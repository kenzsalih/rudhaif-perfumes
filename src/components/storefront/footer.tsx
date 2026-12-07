import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-noir-800 bg-noir-900/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="flex items-start gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/rudhaif-logo-gold.svg"
            alt="Rudhaif De Fumes Crest"
            className="h-24 w-auto shrink-0"
          />
          <div>
            <p className="font-display text-lg tracking-[0.25em] text-alabaster-50">
              RUDHAIF
            </p>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">
              Artisanal perfumery, wild-harvested oud, smokeless ritual coal, and
              handcrafted mabkhara vessels delivered across India.
            </p>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-xs uppercase tracking-[0.2em] text-gold-500">
            Collections
          </h3>
          <ul className="space-y-2.5 text-sm text-neutral-300">
            <li>
              <Link href="/catalog?type=PERFUME" className="hover:text-gold-400">
                Artisanal Perfumes
              </Link>
            </li>
            <li>
              <Link href="/catalog?type=OUD_BAKHOOR" className="hover:text-gold-400">
                Oud &amp; Bakhoor
              </Link>
            </li>
            <li>
              <Link href="/catalog?type=CHARCOAL" className="hover:text-gold-400">
                Charcoal &amp; Coal
              </Link>
            </li>
            <li>
              <Link href="/catalog?type=ACCESSORY" className="hover:text-gold-400">
                Burners &amp; Mabkhara
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs uppercase tracking-[0.2em] text-gold-500">
            Policies &amp; Support
          </h3>
          <ul className="space-y-2.5 text-sm text-neutral-300">
            <li>
              <Link href="/contact" className="hover:text-gold-400">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/shipping-policy" className="hover:text-gold-400">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className="hover:text-gold-400">
                Refund &amp; Cancellation Policy
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-gold-400">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-gold-400">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs uppercase tracking-[0.2em] text-gold-500">
            India Commerce Policy
          </h3>
          <p className="text-sm leading-relaxed text-neutral-400">
            All prices displayed in INR (₹) inclusive of GST. Exclusively online
            payments via UPI, Cards, and Net Banking powered by Razorpay. No Cash
            on Delivery.
          </p>
        </div>
      </div>

      <div className="border-t border-noir-800 px-4 py-5 text-center text-xs tracking-wider text-neutral-500">
        © {new Date().getFullYear()} Rudhaif Perfumes. All rights reserved.
      </div>
    </footer>
  );
}
