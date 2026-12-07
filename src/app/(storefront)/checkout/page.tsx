"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { formatInr } from "@/lib/utils";
import {
  INDIAN_STATES,
  InitiateCheckoutSchema,
} from "@/lib/validations/checkout";
import { initiateCheckoutAction } from "@/actions/checkout/initiate-checkout";
import { verifyPaymentAction } from "@/actions/checkout/verify-payment";

function loadRazorpaySdk(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { items, subtotalInr, clearCart } = useCart();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState<string | null>(null);

  const gstIncludedInr = Math.round((subtotalInr * 18) / 118);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const parsed = InitiateCheckoutSchema.safeParse({
      customer: {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      },
      shippingAddress: {
        addressLine1: formData.addressLine1,
        addressLine2: formData.addressLine2 || undefined,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
      },
    });

    if (!parsed.success) {
      const fieldMap: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[issue.path.length - 1];
        if (typeof key === "string" && !fieldMap[key]) {
          fieldMap[key] = issue.message;
        }
      }
      setErrors(fieldMap);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const initRes = await initiateCheckoutAction({
        ...parsed.data,
        items: items.map((item) => ({
          sku: item.sku,
          quantity: item.quantity,
        })),
      });

      if (!initRes.success) {
        setSubmitError(initRes.error.message);
        setSubmitting(false);
        return;
      }

      // In sandbox mode (before Razorpay keys are configured), confirm immediately.
      if (initRes.data.isSandbox || !initRes.data.razorpayKeyId) {
        const verifyRes = await verifyPaymentAction({
          orderId: initRes.data.orderId,
          gatewayOrderId: initRes.data.gatewayOrderId,
          gatewayPaymentId: `pay_sandbox_${Date.now()}`,
          gatewaySignature: "sandbox_verified",
        });

        if (!verifyRes.success) {
          setSubmitError(verifyRes.error.message);
          setSubmitting(false);
          return;
        }

        clearCart();
        setOrderSubmitted(verifyRes.data.orderNumber);
        setSubmitting(false);
        return;
      }

      // Live / Test Razorpay Checkout Modal
      const loaded = await loadRazorpaySdk();
      if (!loaded || !window.Razorpay) {
        setSubmitError(
          "Unable to load Razorpay Checkout. Check your internet connection and try again."
        );
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: initRes.data.razorpayKeyId,
        amount: Math.round(initRes.data.amountInr * 100),
        currency: initRes.data.currency,
        name: "Rudhaif Perfumes",
        description: `Order ${initRes.data.orderNumber}`,
        order_id: initRes.data.gatewayOrderId,
        prefill: {
          name: parsed.data.customer.name,
          email: parsed.data.customer.email,
          contact: parsed.data.customer.phone,
        },
        theme: {
          color: "#C5A880",
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setSubmitError("Payment window closed before completion.");
          },
        },
        handler: async (response) => {
          const verifyRes = await verifyPaymentAction({
            orderId: initRes.data.orderId,
            gatewayOrderId: response.razorpay_order_id,
            gatewayPaymentId: response.razorpay_payment_id,
            gatewaySignature: response.razorpay_signature,
          });

          if (!verifyRes.success) {
            setSubmitError(verifyRes.error.message);
            setSubmitting(false);
            return;
          }

          clearCart();
          setOrderSubmitted(verifyRes.data.orderNumber);
          setSubmitting(false);
        },
      });

      rzp.on("payment.failed", (failure) => {
        setSubmitError(
          failure.error?.description ||
            "Payment failed. Please retry via UPI, Card, or Net Banking."
        );
        setSubmitting(false);
      });

      rzp.open();
    } catch {
      setSubmitError("Unable to initiate checkout. Please try again.");
      setSubmitting(false);
    }
  };

  if (orderSubmitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <CheckCircle2 className="mx-auto h-12 w-12 text-gold-400" />
        <p className="mt-4 text-xs uppercase tracking-[0.24em] text-gold-500">
          Phase 3 Checkout Simulation
        </p>
        <h1 className="mt-2 font-serif text-4xl text-alabaster-50">
          Order Draft Validated
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-300">
          Reference <span className="text-gold-400">{orderSubmitted}</span>{" "}
          passed Indian PIN code and 10-digit mobile validation. Live Razorpay
          order capture and webhook persistence will connect in Phase 4 &amp; 7.
        </p>
        <Link
          href="/catalog"
          className="mt-8 inline-flex h-12 items-center justify-center bg-gold-500 px-8 text-xs font-medium uppercase tracking-[0.15em] text-noir-950"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-noir-800 pb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-gold-500">
          Secure Online Checkout · India
        </p>
        <h1 className="mt-2 font-serif text-4xl text-alabaster-50">
          Delivery &amp; Razorpay Payment
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="border border-noir-800 bg-noir-900/50 p-12 text-center">
          <p className="font-serif text-2xl text-alabaster-50">
            Your bag is currently empty
          </p>
          <p className="mt-2 text-sm text-neutral-400">
            Add perfumes, oud chips, charcoal, or a mabkhara before checking out.
          </p>
          <Link
            href="/catalog"
            className="mt-6 inline-flex h-12 items-center justify-center bg-gold-500 px-8 text-xs font-medium uppercase tracking-[0.15em] text-noir-950"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          <form onSubmit={handleSubmit} className="space-y-8 lg:col-span-7">
            <section className="border border-noir-800 bg-noir-900/50 p-6">
              <h2 className="mb-5 font-serif text-2xl text-alabaster-50">
                1. Contact Details
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-neutral-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Aarav Mehta"
                    className="h-11 w-full border border-noir-800 bg-noir-950 px-3 text-sm text-alabaster-50 focus:border-gold-400 focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-400">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-neutral-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="client@example.com"
                    className="h-11 w-full border border-noir-800 bg-noir-950 px-3 text-sm text-alabaster-50 focus:border-gold-400 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-400">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-neutral-300">
                    Indian Mobile (+91)
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="9876543210"
                    className="h-11 w-full border border-noir-800 bg-noir-950 px-3 text-sm text-alabaster-50 focus:border-gold-400 focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-400">{errors.phone}</p>
                  )}
                </div>
              </div>
            </section>

            <section className="border border-noir-800 bg-noir-900/50 p-6">
              <h2 className="mb-5 font-serif text-2xl text-alabaster-50">
                2. Indian Shipping Address
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-neutral-300">
                    Address Line 1
                  </label>
                  <input
                    type="text"
                    value={formData.addressLine1}
                    onChange={(e) =>
                      setFormData({ ...formData, addressLine1: e.target.value })
                    }
                    placeholder="Flat 402, Sea Breeze, Bandra West"
                    className="h-11 w-full border border-noir-800 bg-noir-950 px-3 text-sm text-alabaster-50 focus:border-gold-400 focus:outline-none"
                  />
                  {errors.addressLine1 && (
                    <p className="mt-1 text-xs text-red-400">
                      {errors.addressLine1}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-neutral-300">
                    Landmark / Locality (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.addressLine2}
                    onChange={(e) =>
                      setFormData({ ...formData, addressLine2: e.target.value })
                    }
                    placeholder="Near Pali Hill"
                    className="h-11 w-full border border-noir-800 bg-noir-950 px-3 text-sm text-alabaster-50 focus:border-gold-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-neutral-300">
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    placeholder="Mumbai"
                    className="h-11 w-full border border-noir-800 bg-noir-950 px-3 text-sm text-alabaster-50 focus:border-gold-400 focus:outline-none"
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-red-400">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-neutral-300">
                    State / UT
                  </label>
                  <select
                    value={formData.state}
                    onChange={(e) =>
                      setFormData({ ...formData, state: e.target.value })
                    }
                    className="h-11 w-full border border-noir-800 bg-noir-950 px-3 text-sm text-alabaster-50 focus:border-gold-400 focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-neutral-300">
                    6-Digit PIN Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={formData.pincode}
                    onChange={(e) =>
                      setFormData({ ...formData, pincode: e.target.value })
                    }
                    placeholder="400050"
                    className="h-11 w-full border border-noir-800 bg-noir-950 px-3 text-sm text-alabaster-50 focus:border-gold-400 focus:outline-none"
                  />
                  {errors.pincode && (
                    <p className="mt-1 text-xs text-red-400">
                      {errors.pincode}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="border border-gold-500/30 bg-gold-500/5 p-5">
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-gold-400">
                    Online Payment Only · Razorpay (No COD)
                  </p>
                  <p className="mt-1 text-xs text-neutral-300">
                    Supports Google Pay, PhonePe, Paytm UPI, Visa, MasterCard,
                    RuPay, Amex, and Net Banking.
                  </p>
                </div>
              </div>
            </section>

            {submitError && (
              <p className="border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-gold-500 text-xs font-medium uppercase tracking-[0.16em] text-noir-950 transition-colors hover:bg-gold-400 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting
                ? "Initiating Razorpay..."
                : `Proceed to Razorpay — ${formatInr(subtotalInr)}`}
            </button>
          </form>

          {/* Order Summary */}
          <aside className="h-fit border border-noir-800 bg-noir-900/60 p-6 lg:col-span-5">
            <h2 className="mb-5 font-serif text-2xl text-alabaster-50">
              Order Summary
            </h2>
            <ul className="space-y-3 border-b border-noir-800 pb-5">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-start justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="text-alabaster-50">{item.productName}</p>
                    <p className="text-xs text-neutral-400">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-alabaster-50">
                    {formatInr(item.unitPriceInr * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 pt-5 text-sm">
              <div className="flex justify-between text-neutral-400">
                <span>Shipping (Insured Pan-India)</span>
                <span className="text-gold-400">Complimentary</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Included GST (18% est.)</span>
                <span>{formatInr(gstIncludedInr)}</span>
              </div>
              <div className="flex justify-between border-t border-noir-800 pt-3 text-base font-medium text-alabaster-50">
                <span>Total Payable (INR)</span>
                <span>{formatInr(subtotalInr)}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

