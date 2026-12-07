"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { PRODUCTS } from "@/lib/catalog/sample-products";
import { createRazorpayOrder } from "@/lib/payments/razorpay";
import { InitiateCheckoutSchema } from "@/lib/validations/checkout";
import type { ActionResult } from "@/types/actions";

const CheckoutPayloadSchema = InitiateCheckoutSchema.extend({
  items: z
    .array(
      z.object({
        sku: z.string().min(1),
        quantity: z.number().int().min(1).max(10),
      })
    )
    .min(1, "Your shopping bag is empty"),
});

export interface InitiateCheckoutData {
  orderId: string;
  orderNumber: string;
  amountInr: number;
  gatewayOrderId: string;
  currency: "INR";
  isSandbox: boolean;
  razorpayKeyId?: string;
}

export async function initiateCheckoutAction(
  rawInput: z.infer<typeof CheckoutPayloadSchema>
): Promise<ActionResult<InitiateCheckoutData>> {
  const parsed = CheckoutPayloadSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid checkout payload",
      },
    };
  }

  const { customer, shippingAddress, items } = parsed.data;
  const orderNumber = `RUD-${new Date().getFullYear()}-${Math.floor(
    10000 + Math.random() * 89999
  )}`;

  // Resolve authoritative prices & stock from PostgreSQL when available,
  // falling back to catalog definitions if DB is not yet provisioned.
  const canUseDb = Boolean(process.env.DATABASE_URL);
  if (canUseDb) {
    try {
      const session = await auth();
      const dbVariants = await prisma.productVariant.findMany({
        where: { sku: { in: items.map((i) => i.sku) } },
        include: { product: true },
      });

      const variantBySku = new Map(dbVariants.map((v) => [v.sku, v]));
      let subtotalInr = 0;

      const lineItems = items.map((reqItem) => {
        const variant = variantBySku.get(reqItem.sku);
        if (!variant || !variant.isAvailable) {
          throw new Error(`NOT_FOUND:${reqItem.sku}`);
        }
        if (variant.stockQuantity < reqItem.quantity) {
          throw new Error(`INSUFFICIENT_STOCK:${variant.product.name}`);
        }
        const unitPrice = Number(variant.priceInr);
        const total = unitPrice * reqItem.quantity;
        subtotalInr += total;
        return {
          variantId: variant.id,
          productName: variant.product.name,
          variantSku: variant.sku,
          variantLabel: variant.label,
          unitPriceInr: unitPrice,
          quantity: reqItem.quantity,
          totalPriceInr: total,
        };
      });

      const taxAmountInr = Math.round((subtotalInr * 18) / 118);
      const razorpayOrder = await createRazorpayOrder({
        amountInr: subtotalInr,
        receipt: orderNumber,
      });

      const createdOrder = await prisma.$transaction(async (tx) => {
        const order = await tx.order.create({
          data: {
            orderNumber,
            userId: session?.user?.id || null,
            customerEmail: customer.email,
            customerPhone: customer.phone,
            shippingAddressSnapshot: {
              ...shippingAddress,
              fullName: customer.name,
              phone: customer.phone,
              country: "IN",
            },
            status: "PENDING_PAYMENT",
            subtotalInr,
            taxAmountInr,
            shippingFeeInr: 0,
            totalAmountInr: subtotalInr,
            currency: "INR",
            items: {
              create: lineItems,
            },
          },
        });

        await tx.paymentRecord.create({
          data: {
            orderId: order.id,
            gatewayProvider: "RAZORPAY",
            gatewayOrderId: razorpayOrder.id,
            status: "INITIATED",
            amountInr: subtotalInr,
          },
        });

        return order;
      });

      return {
        success: true,
        data: {
          orderId: createdOrder.id,
          orderNumber: createdOrder.orderNumber,
          amountInr: subtotalInr,
          gatewayOrderId: razorpayOrder.id,
          currency: "INR",
          isSandbox: razorpayOrder.isSandbox,
          razorpayKeyId: razorpayOrder.isSandbox
            ? undefined
            : process.env.PAYMENT_GATEWAY_KEY_ID,
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.startsWith("INSUFFICIENT_STOCK:")) {
        return {
          success: false,
          error: {
            code: "INSUFFICIENT_STOCK",
            message: `Insufficient stock for ${msg.split(":")[1]}.`,
          },
        };
      }
      if (msg.startsWith("NOT_FOUND:")) {
        return {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: `SKU ${msg.split(":")[1]} is no longer available.`,
          },
        };
      }
      console.warn("[initiateCheckoutAction] DB unavailable, using sandbox:", msg);
    }
  }

  // Sandbox fallback when DATABASE_URL is not connected
  let subtotalInr = 0;
  for (const reqItem of items) {
    const found = PRODUCTS.flatMap((p) => p.variants).find(
      (v) => v.sku === reqItem.sku
    );
    if (!found) {
      return {
        success: false,
        error: {
          code: "NOT_FOUND",
          message: `SKU ${reqItem.sku} not found.`,
        },
      };
    }
    subtotalInr += found.priceInr * reqItem.quantity;
  }

  const razorpayOrder = await createRazorpayOrder({
    amountInr: subtotalInr,
    receipt: orderNumber,
  });

  return {
    success: true,
    data: {
      orderId: `sandbox_${orderNumber}`,
      orderNumber,
      amountInr: subtotalInr,
      gatewayOrderId: razorpayOrder.id,
      currency: "INR",
      isSandbox: true,
    },
  };
}

