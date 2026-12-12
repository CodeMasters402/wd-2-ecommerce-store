import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy — NorthMart" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">Privacy policy</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-slate-700">
        <p>
          NorthMart collects only what it needs to run the shop: your name, email and shipping address, your orders,
          and the reviews and wishlist items you choose to save. Passwords are stored as one-way hashes — we never
          see or store your actual password.
        </p>
        <p>
          Payments are processed by Stripe; your card details go directly to Stripe and are never stored on our
          servers. We do not sell your data to anyone, and we do not use it for advertising.
        </p>
        <p>
          You can ask for a copy of your data, or for your account to be deleted, at any time by emailing
          admin@northmart.store. This is a demo store built for a portfolio project — do not enter real payment
          details; Stripe runs in test mode only.
        </p>
      </div>
    </div>
  );
}
