import type { Metadata } from "next";
import { PolicyLayout } from "@/components/storefront/policy-layout";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description:
    "Pan-India insured dispatch, processing timelines, and tracking information for Rudhaif Perfumes.",
};

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Delivery & Logistics"
      title="Shipping Policy"
      lastUpdated="December 2026"
    >
      <h2>1. Coverage &amp; Carriers</h2>
      <p>
        We ship across all serviceable Indian postal PIN codes using trusted
        domestic surface and air courier partners. Because fine perfumes contain
        concentrated alcohol-based extracts, certain shipments travel via
        compliant surface express routes.
      </p>

      <h2>2. Dispatch &amp; Delivery Timelines</h2>
      <ul>
        <li>
          <strong>Order Processing:</strong> Prepaid orders are packed and
          dispatched within <strong>1–2 business days</strong> (excluding
          Sundays and public holidays).
        </li>
        <li>
          <strong>Estimated Transit:</strong> Metro cities typically receive
          orders within <strong>2–4 business days</strong>; rest of India within{" "}
          <strong>4–7 business days</strong>.
        </li>
      </ul>

      <h2>3. Shipping Charges &amp; Tracking</h2>
      <p>
        Complimentary insured pan-India shipping is included on all standard
        orders. Once dispatched, your courier name and AWB tracking number are
        sent directly to your checkout email address.
      </p>
    </PolicyLayout>
  );
}

