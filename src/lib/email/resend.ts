import { Resend } from "resend";

interface OrderEmailItem {
  productName: string;
  variantLabel: string;
  quantity: number;
  totalPriceInr: number;
}

/**
 * Send an HTML order confirmation receipt via Resend.
 * Silently skips if RESEND_API_KEY is not configured in local dev.
 */
export async function sendOrderConfirmationEmail(params: {
  to: string;
  orderNumber: string;
  totalAmountInr: number;
  items: OrderEmailItem[];
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info(
      `[Resend] Skipped confirmation email for ${params.orderNumber} (RESEND_API_KEY not set).`
    );
    return { skipped: true };
  }

  const resend = new Resend(apiKey);
  const from =
    process.env.EMAIL_FROM ?? "Rudhaif Perfumes <orders@rudhaifperfumes.com>";

  const rowsHtml = params.items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #262626;color:#faf8f5;">${item.productName} (${item.variantLabel})</td>
          <td style="padding:8px 0;border-bottom:1px solid #262626;color:#c5a880;text-align:center;">× ${item.quantity}</td>
          <td style="padding:8px 0;border-bottom:1px solid #262626;color:#faf8f5;text-align:right;">₹${item.totalPriceInr.toLocaleString("en-IN")}</td>
        </tr>`
    )
    .join("");

  const html = `
    <div style="background:#080808;color:#faf8f5;font-family:Georgia,serif;padding:32px;max-width:600px;margin:0 auto;border:1px solid #1e1e1e;">
      <p style="letter-spacing:0.25em;color:#c5a880;font-size:11px;text-transform:uppercase;">Rudhaif Perfumes · India</p>
      <h1 style="font-weight:normal;font-size:28px;margin:12px 0;">Order Confirmed — ${params.orderNumber}</h1>
      <p style="color:#d4d4d4;font-family:sans-serif;font-size:14px;line-height:1.6;">
        Thank you for your order. Your artisanal fragrances and ritual essentials are being prepared for insured pan-India dispatch.
      </p>
      <table style="width:100%;border-collapse:collapse;margin:24px 0;font-family:sans-serif;font-size:14px;">
        ${rowsHtml}
      </table>
      <p style="font-family:sans-serif;font-size:16px;color:#d4af37;text-align:right;">
        Total Paid (INR, GST Inclusive): <strong>₹${params.totalAmountInr.toLocaleString("en-IN")}</strong>
      </p>
    </div>
  `;

  return resend.emails.send({
    from,
    to: params.to,
    subject: `Order Confirmed: ${params.orderNumber} | Rudhaif Perfumes`,
    html,
  });
}

