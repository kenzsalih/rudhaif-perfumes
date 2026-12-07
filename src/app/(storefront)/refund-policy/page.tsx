import type { Metadata } from "next";
import { PolicyLayout } from "@/components/storefront/policy-layout";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "Cancellation, damaged-in-transit replacement, and refund rules for Rudhaif Perfumes.",
};

export default function RefundPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Client Care"
      title="Refund & Cancellation Policy"
      lastUpdated="December 2026"
    >
      <h2>1. Hygiene &amp; Non-Returnable Items</h2>
      <p>
        Due to the personal, hygienic, and artisanal nature of fine fragrances,
        attars, agarwood chips, bakhoor, and charcoal,{" "}
        <strong>
          opened, unsealed, or used products cannot be returned or exchanged
        </strong>
        .
      </p>

      <h2>2. Damaged, Leaking, or Incorrect Items</h2>
      <ul>
        <li>
          If your parcel arrives damaged, leaking, or missing an item, contact
          us within <strong>48 hours of delivery</strong> at{" "}
          <span className="text-gold-400">support@rudhaifperfumes.com</span>{" "}
          with your order number and a clear <strong>unboxing video</strong>{" "}
          showing the sealed outer package and damaged item.
        </li>
        <li>
          Once verified, we will dispatch a complimentary replacement or issue a
          full refund.
        </li>
      </ul>

      <h2>3. Order Cancellations</h2>
      <p>
        Prepaid orders may be cancelled prior to dispatch by emailing our
        support team with your order number. Once an AWB tracking number is
        assigned and the parcel is handed to the courier, cancellations are no
        longer possible.
      </p>

      <h2>4. Refund Processing Timeline</h2>
      <p>
        Approved refunds are credited back to the original Razorpay payment
        method (UPI, Card, or Net Banking) within{" "}
        <strong>5–7 business days</strong>. Cash refunds are not applicable as
        all orders are prepaid online.
      </p>
    </PolicyLayout>
  );
}

