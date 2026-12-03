import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeAdminRequest } from "@/lib/auth/admin-api";
import { prisma } from "@/lib/db/prisma";

const UpdateOrderSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]),
  carrierName: z.string().optional(),
  trackingNumber: z.string().optional(),
});

export async function GET(req: Request) {
  if (!(await authorizeAdminRequest(req))) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ orders: [], note: "DATABASE_URL not configured" });
  }

  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        items: true,
        shipment: true,
        payment: { select: { status: true, gatewayProvider: true } },
      },
    });

    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json({
      orders: [],
      note: "Database tables not yet initialized (run npm run db:push)",
    });
  }
}

export async function PATCH(req: Request) {
  if (!(await authorizeAdminRequest(req))) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = UpdateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 422 }
    );
  }

  const { orderId, status, carrierName, trackingNumber } = parsed.data;

  const updated = await prisma.$transaction(async (tx) => {
    const order = await tx.order.update({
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

    return order;
  });

  return NextResponse.json({ order: updated });
}

