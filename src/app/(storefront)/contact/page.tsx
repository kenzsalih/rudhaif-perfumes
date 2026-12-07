import type { Metadata } from "next";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { PolicyLayout } from "@/components/storefront/policy-layout";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach Rudhaif Perfumes client care via phone, WhatsApp, Instagram, or email.",
};

export default function ContactPage() {
  return (
    <PolicyLayout
      eyebrow="Client Sanctuary"
      title="Contact Us"
      lastUpdated="December 2026"
    >
      <p>
        Whether you need guidance selecting an oud grade, help with bakhoor and
        charcoal pairing, or an update on an existing order, our team is ready
        to assist.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="border border-noir-800 bg-noir-900/60 p-6">
          <div className="flex items-center gap-2.5 text-gold-400">
            <Phone className="h-4 w-4" />
            <span className="text-xs uppercase tracking-[0.18em]">
              Call Us
            </span>
          </div>
          <a
            href="tel:+919895516970"
            className="mt-3 block text-base text-alabaster-50 transition-colors hover:text-gold-400"
          >
            +91 9895516970
          </a>
          <p className="mt-1 text-xs text-neutral-400">
            Direct client care line during business hours.
          </p>
        </div>

        <div className="border border-noir-800 bg-noir-900/60 p-6">
          <div className="flex items-center gap-2.5 text-gold-400">
            <MessageCircle className="h-4 w-4" />
            <span className="text-xs uppercase tracking-[0.18em]">
              WhatsApp
            </span>
          </div>
          <a
            href="https://wa.me/919895516970"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block text-base text-alabaster-50 transition-colors hover:text-gold-400"
          >
            +91 9895516970
          </a>
          <p className="mt-1 text-xs text-neutral-400">
            Quick fragrance consultations &amp; order updates on WhatsApp.
          </p>
        </div>

        <div className="border border-noir-800 bg-noir-900/60 p-6">
          <div className="flex items-center gap-2.5 text-gold-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <span className="text-xs uppercase tracking-[0.18em]">
              Instagram
            </span>
          </div>
          <a
            href="https://instagram.com/rudhaif.official"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block text-base text-alabaster-50 transition-colors hover:text-gold-400"
          >
            @rudhaif.official
          </a>
          <p className="mt-1 text-xs text-neutral-400">
            New releases, oud rituals &amp; behind-the-scenes stories.
          </p>
        </div>

        <div className="border border-noir-800 bg-noir-900/60 p-6">
          <div className="flex items-center gap-2.5 text-gold-400">
            <Mail className="h-4 w-4" />
            <span className="text-xs uppercase tracking-[0.18em]">
              Email Support
            </span>
          </div>
          <a
            href="mailto:support@rudhaifperfumes.com"
            className="mt-3 block text-base text-alabaster-50 transition-colors hover:text-gold-400"
          >
            support@rudhaifperfumes.com
          </a>
          <p className="mt-1 text-xs text-neutral-400">
            Include your Order Number (e.g. RUD-2026-XXXXX) for fastest help.
          </p>
        </div>

        <div className="border border-noir-800 bg-noir-900/60 p-6">
          <div className="flex items-center gap-2.5 text-gold-400">
            <Clock className="h-4 w-4" />
            <span className="text-xs uppercase tracking-[0.18em]">
              Support Hours
            </span>
          </div>
          <p className="mt-3 text-base text-alabaster-50">
            Monday – Saturday, 10:00 AM – 6:30 PM IST
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            Typical response time within 24 business hours.
          </p>
        </div>

        <div className="border border-noir-800 bg-noir-900/60 p-6">
          <div className="flex items-center gap-2.5 text-gold-400">
            <MapPin className="h-4 w-4" />
            <span className="text-xs uppercase tracking-[0.18em]">
              Registered Business Address
            </span>
          </div>
          <p className="mt-3 text-base text-alabaster-50">
            Rudhaif Perfumes, India
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            Add your full street address &amp; PIN code before submitting for Razorpay KYC.
          </p>
        </div>
      </div>
    </PolicyLayout>
  );
}
