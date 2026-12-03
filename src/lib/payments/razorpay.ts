import crypto from "crypto";
import Razorpay from "razorpay";

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.PAYMENT_GATEWAY_KEY_ID &&
      process.env.PAYMENT_GATEWAY_KEY_SECRET
  );
}

/** Create a Razorpay order (in paise) or a deterministic sandbox order if keys are unset. */
export async function createRazorpayOrder(params: {
  amountInr: number;
  receipt: string;
}): Promise<{ id: string; amountPaise: number; currency: "INR"; isSandbox: boolean }> {
  const amountPaise = Math.round(params.amountInr * 100);

  if (!isRazorpayConfigured()) {
    return {
      id: `order_sandbox_${crypto.randomBytes(6).toString("hex")}`,
      amountPaise,
      currency: "INR",
      isSandbox: true,
    };
  }

  const client = new Razorpay({
    key_id: process.env.PAYMENT_GATEWAY_KEY_ID!,
    key_secret: process.env.PAYMENT_GATEWAY_KEY_SECRET!,
  });

  const order = await client.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: params.receipt,
  });

  return {
    id: order.id,
    amountPaise: Number(order.amount),
    currency: "INR",
    isSandbox: false,
  };
}

/** Verify Razorpay checkout callback HMAC-SHA256 signature. */
export function verifyRazorpayCheckoutSignature(params: {
  gatewayOrderId: string;
  gatewayPaymentId: string;
  gatewaySignature: string;
}): boolean {
  const secret = process.env.PAYMENT_GATEWAY_KEY_SECRET;
  if (!secret) {
    return params.gatewayOrderId.startsWith("order_sandbox_");
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${params.gatewayOrderId}|${params.gatewayPaymentId}`)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expected),
    Buffer.from(params.gatewaySignature)
  );
}

/** Verify Razorpay webhook X-Razorpay-Signature against raw JSON body. */
export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const webhookSecret = process.env.PAYMENT_GATEWAY_WEBHOOK_SECRET;
  if (!webhookSecret || !signatureHeader) return false;

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (expected.length !== signatureHeader.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(expected),
    Buffer.from(signatureHeader)
  );
}

