import type { Metadata } from "next";
import { PolicyLayout } from "@/components/storefront/policy-layout";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms and conditions governing purchases of perfumes, oud, charcoal, and mabkhara from Rudhaif Perfumes.",
};

export default function TermsPage() {
  return (
    <PolicyLayout
      eyebrow="Legal & Compliance"
      title="Terms of Service"
      lastUpdated="December 2026"
    >
      <p>
        By accessing or purchasing from Rudhaif Perfumes, you agree to the
        following terms and conditions applicable across India.
      </p>

      <h2>1. Products &amp; Pricing</h2>
      <ul>
        <li>
          All prices are listed in <strong>Indian Rupees (INR ₹)</strong> and
          are inclusive of applicable Goods and Services Tax (GST) unless stated
          otherwise.
        </li>
        <li>
          Artisanal perfumes, wild agarwood (oud), bakhoor, and charcoal are
          crafted in small batches; minor natural variations in resin grain or
          oil hue are inherent to authentic natural ingredients.
        </li>
      </ul>

      <h2>2. Exclusively Online Prepaid Orders</h2>
      <p>
        All orders must be paid online at checkout via UPI, Credit/Debit Cards,
        or Net Banking through Razorpay. <strong>Cash on Delivery (COD) is not
        offered.</strong>
      </p>

      <h2>3. Order Acceptance &amp; Cancellation</h2>
      <p>
        We reserve the right to cancel or refund any order in the event of an
        unexpected stock discrepancy or unserviceable PIN code, with a full
        refund issued to the original payment method.
      </p>

      <h2>4. Governing Law</h2>
      <p>
        These terms are governed by the laws of India, and any disputes shall be
        subject to the jurisdiction of competent courts in India.
      </p>
    </PolicyLayout>
  );
}

