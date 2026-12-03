"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { verifyRazorpayCheckoutSignature } from "@/lib/payments/razorpay";
import { sendOrderConfirmationEmail } from "@/lib/email/resend";
import type { ActionResult } from "@/types/actions";

const VerifyPaymentSchema = z.object({
  orderId: z.string().min(1),
  gatewayOrderId: z.string().min(1),
  gatewayPaymentId: z.string().min(1),
  gatewaySignature: z.string().min(1),
});

export async function verifyPaymentAction(
  rawInput: z.infer<typeof VerifyPaymentSchema>
): Promise<ActionResult<{ orderNumber: string; isConfirmed: boolean }>> {
  const parsed = VerifyPaymentSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid payment verification payload.",
      },
    };
  }

  const { orderId, gatewayOrderId, gatewayPaymentId, gatewaySignature } =
    parsed.data;

  const isValid = verifyRazorpayCheckoutSignature({
    gatewayOrderId,
    gatewayPaymentId,
    gatewaySignature,
  });

  if (!isValid) {
    return {
      success: false,
      error: {
        code: "PAYMENT_FAILED",
        message: "Razorpay signature verification failed.",
      },
    };
  }

  if (orderId.startsWith("sandbox_") || !process.env.DATABASE_URL) {
    return {
      success: true,
      data: {
        orderNumber: orderId.replace("sandbox_", ""),
        isConfirmed: true,
      },
    };
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, payment: true },
  });

  if (!order) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Order not found." },
    };
  }

  if (order.status !== "PAID") {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { status: "PAID" },
      });

      if (order.payment) {
        await tx.paymentRecord.update({
          where: { id: order.payment.id },
          data: {
            status: "SUCCESS",
            gatewayPaymentId,
            gatewaySignature,
          },
        });
      }

      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.updateMany({
            where: {
              id: item.variantId,
              stockQuantity: { gte: item.quantity },
            },
            data: { stockQuantity: { decrement: item.quantity } },
          });
        }
      }
    });

    await sendOrderConfirmationEmail({
      to: order.customerEmail,
      orderNumber: order.orderNumber,
      totalAmountInr: Number(order.totalAmountInr),
      items: order.items.map((item) => ({
        productName: item.productName,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        totalPriceInr: Number(item.totalPriceInr),
      })),
    });
  }

  return {
    success: true,
    data: {
      orderNumber: order.orderNumber,
      isConfirmed: true,
    },
  };
}

