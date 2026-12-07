import type { Metadata } from "next";
import { PolicyLayout } from "@/components/storefront/policy-layout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Rudhaif Perfumes collects, uses, and protects your order and delivery information.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Legal & Compliance"
      title="Privacy Policy"
      lastUpdated="December 2026"
    >
      <p>
        Rudhaif Perfumes (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) respects your privacy and is
        committed to protecting the personal information you share while browsing
        and placing orders on our storefront.
      </p>

      <h2>1. Information We Collect</h2>
      <ul>
        <li>
          <strong>Order &amp; Delivery Details:</strong> Name, email address,
          10-digit Indian mobile number, and shipping address (including PIN
          code) provided during guest checkout.
        </li>
        <li>
          <strong>Payment Verification Data:</strong> Transaction references and
          payment status returned by Razorpay. We never store your card numbers,
          CVV, or UPI PINs on our servers.
        </li>
        <li>
          <strong>Cart State:</strong> Your shopping bag is stored locally in
          your browser so items persist across visits.
        </li>
      </ul>

      <h2>2. How We Use Your Information</h2>
      <ul>
        <li>To process and verify prepaid online payments via Razorpay.</li>
        <li>
          To dispatch orders across India and send order confirmation and
          AWB tracking updates via email.
        </li>
        <li>To respond to customer support and replacement requests.</li>
      </ul>

      <h2>3. Data Sharing &amp; Security</h2>
      <p>
        We share necessary delivery information only with our payment processor
        (Razorpay) and domestic courier partners to fulfill your order. We do
        not sell or rent customer data to third parties.
      </p>

      <h2>4. Contact for Privacy Inquiries</h2>
      <p>
        For data access or deletion requests, email{" "}
        <span className="text-gold-400">support@rudhaifperfumes.com</span>.
      </p>
    </PolicyLayout>
  );
}

