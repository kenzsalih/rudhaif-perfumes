import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "rudhaif-perfumes",
    phase: "phase-3-foundation",
    paymentProvider: process.env.PAYMENT_GATEWAY_PROVIDER ?? "RAZORPAY",
    timestamp: new Date().toISOString(),
  });
}

