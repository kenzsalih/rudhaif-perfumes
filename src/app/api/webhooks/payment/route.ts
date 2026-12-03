import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay";
import { sendOrderConfirmationEmail } from "@/lib/email/resend";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
  };
}

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  const payload = JSON.parse(rawBody) as RazorpayWebhookPayload;
  const event = payload.event;

  if (event !== "payment.captured" && event !== "order.paid") {
    return NextResponse.json({ received: true, ignored: true });
  }

  const gatewayOrderId = payload.payload?.payment?.entity?.order_id;
  const gatewayPaymentId = payload.payload?.payment?.entity?.id;

  if (!gatewayOrderId || !gatewayPaymentId) {
    return NextResponse.json(
      { error: "Missing gateway order or payment identifier" },
      { status: 400 }
    );
  }

  const paymentRecord = await prisma.paymentRecord.findUnique({
    where: { gatewayOrderId },
    include: {
      order: {
        include: { items: true },
      },
    },
  });

  if (!paymentRecord) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Idempotent guard: already captured
  if (
    paymentRecord.status === "SUCCESS" ||
    paymentRecord.order.status === "PAID"
  ) {
    return NextResponse.json({ received: true, idempotent: true });
  }

  await prisma.$transaction(async (tx) => {
    await tx.paymentRecord.update({
      where: { id: paymentRecord.id },
      data: {
        status: "SUCCESS",
        gatewayPaymentId,
        rawPayload: payload as unknown as Prisma.InputJsonValue,
      },
    });

    await tx.order.update({
      where: { id: paymentRecord.orderId },
      data: { status: "PAID" },
    });

    for (const item of paymentRecord.order.items) {
      if (item.variantId) {
        await tx.productVariant.updateMany({
          where: {
            id: item.variantId,
            stockQuantity: { gte: item.quantity },
          },
          data: {
            stockQuantity: { decrement: item.quantity },
          },
        });
      }
    }
  });

  await sendOrderConfirmationEmail({
    to: paymentRecord.order.customerEmail,
    orderNumber: paymentRecord.order.orderNumber,
    totalAmountInr: Number(paymentRecord.order.totalAmountInr),
    items: paymentRecord.order.items.map((item) => ({
      productName: item.productName,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      totalPriceInr: Number(item.totalPriceInr),
    })),
  });

  return NextResponse.json({ received: true, processed: true });
}

