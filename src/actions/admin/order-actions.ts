"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import type { ActionResult } from "@/types/actions";

const UpdateOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]),
  carrierName: z.string().optional(),
  trackingNumber: z.string().optional(),
});

export async function updateOrderStatusAction(
  rawInput: z.infer<typeof UpdateOrderStatusSchema>
): Promise<ActionResult<{ orderId: string; status: string }>> {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;

  if (!session?.user || (role !== "ADMIN" && role !== "FULFILLMENT")) {
    return {
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "Admin or Fulfillment role required.",
      },
    };
  }

  const parsed = UpdateOrderStatusSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid status update.",
      },
    };
  }

  const { orderId, status, carrierName, trackingNumber } = parsed.data;

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status },
    });

    if (status === "SHIPPED" && carrierName && trackingNumber) {
      await tx.shipmentRecord.upsert({
        where: { orderId },
        update: { carrierName, trackingNumber },
        create: { orderId, carrierName, trackingNumber },
      });
    }
  });

  revalidatePath("/admin");

  return {
    success: true,
    data: { orderId, status },
  };
}

