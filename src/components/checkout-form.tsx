"use client";

import { useState } from "react";
import Image from "next/image";
import { createCheckoutSession } from "@/lib/actions/checkout";
import { saveAddress } from "@/lib/actions/account";
import { formatPrice } from "@/lib/money";
import { useToast } from "./toast";

export interface CheckoutAddress {
  id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface CheckoutLine {
  productId: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  image: string | null;
}

export function CheckoutForm({
  addresses,
  lines,
  subtotal,
  shipping,
  total,
}: {
  addresses: CheckoutAddress[];
  lines: CheckoutLine[];
  subtotal: number;
  shipping: number;
  total: number;
}) {
  const toast = useToast();
  const [selectedAddress, setSelectedAddress] = useState<string>(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? "");
  const [showNewAddress, setShowNewAddress] = useState(addresses.length === 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  async function onPay() {
    setError(null);
    if (!selectedAddress) {
      setError("Please choose or add a shipping address first.");
      return;
    }
    setBusy(true);
    try {
      const res = await createCheckoutSession(selectedAddress);
      if (!res.ok) {
        if (res.error === "stripe-not-configured") {
          setError(
            "Stripe test keys are not configured for this store yet, so the test payment cannot start. The shop owner needs to add STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY (test mode) to .env — see README."
          );
        } else if (res.error === "insufficient-stock") {
          setError(`Sorry — "${(res as { product?: string }).product ?? "an item"}" no longer has enough stock. Please update your cart.`);
        } else {
          setError("Something went wrong starting checkout. Please try again.");
        }
        return;
      }
      window.location.href = res.url as string;
    } catch {
      setError("Something went wrong starting checkout. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onNewAddress(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const fd = new FormData(e.currentTarget);
    const data = {
      fullName: String(fd.get("fullName") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      street: String(fd.get("street") ?? ""),
      city: String(fd.get("city") ?? ""),
      postalCode: String(fd.get("postalCode") ?? ""),
      country: String(fd.get("country") ?? "Pakistan"),
    };
    const res = await saveAddress(data);
    if (!res.ok) {
      setFormError(res.error ?? "Could not save the address");
      return;
    }
    toast("Address saved");
    setShowNewAddress(false);
    window.location.reload();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-lg font-bold">Shipping address</h2>
          {addresses.length > 0 && (
            <div className="mt-4 space-y-3">
              {addresses.map((a) => (
                <label key={a.id} className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${selectedAddress === a.id ? "border-brand-600 bg-brand-50" : ""}`}>
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddress === a.id}
                    onChange={() => setSelectedAddress(a.id)}
                    className="mt-1 accent-brand-600"
                  />
                  <span className="text-sm">
                    <span className="font-semibold">{a.fullName}</span>
                    {a.isDefault && <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700">Default</span>}
                    <br />
                    {a.street}, {a.city} {a.postalCode}, {a.country}
                    <br />
                    <span className="text-slate-500">{a.phone}</span>
                  </span>
                </label>
              ))}
            </div>
          )}
          {!showNewAddress ? (
            <button onClick={() => setShowNewAddress(true)} className="mt-4 rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-slate-50">
              + Add a new address
            </button>
          ) : (
            <form onSubmit={onNewAddress} className="mt-4 grid gap-3 sm:grid-cols-2">
              <input name="fullName" required placeholder="Full name" className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" />
              <input name="phone" required placeholder="Phone" className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" />
              <input name="street" required placeholder="Street address" className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500 sm:col-span-2" />
              <input name="city" required placeholder="City" className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" />
              <input name="postalCode" required placeholder="Postal code" className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" />
              <input name="country" defaultValue="Pakistan" placeholder="Country" className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" />
              {formError && <p className="text-sm text-red-600 sm:col-span-2">{formError}</p>}
              <div className="flex gap-2 sm:col-span-2">
                <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                  Save address
                </button>
                {addresses.length > 0 && (
                  <button type="button" onClick={() => setShowNewAddress(false)} className="rounded-lg border px-4 py-2 text-sm">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </section>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-lg font-bold">Payment</h2>
          <p className="mt-2 text-sm text-slate-600">
            You will be redirected to Stripe Checkout (test mode) to pay securely with a card.
            Use the test card <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">4242 4242 4242 4242</code>,
            any future expiry date and any CVC.
          </p>
        </section>
      </div>

      <div className="h-fit rounded-xl border bg-white p-5">
        <h2 className="text-lg font-bold">Order summary</h2>
        <ul className="mt-4 space-y-3">
          {lines.map((l) => (
            <li key={l.productId} className="flex items-center gap-3 text-sm">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {l.image && <Image src={l.image} alt={l.name} fill sizes="48px" className="object-cover" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{l.name}</span>
                <span className="text-slate-500">Qty {l.quantity}</span>
              </span>
              <span className="font-medium">{formatPrice(l.price * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-medium">{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Shipping</dt><dd className="font-medium">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
          <div className="flex justify-between border-t pt-2 text-base font-bold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
        </dl>
        {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button
          onClick={onPay}
          disabled={busy || lines.length === 0}
          className="mt-5 w-full rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300"
        >
          {busy ? "Starting secure checkout…" : `Pay ${formatPrice(total)}`}
        </button>
      </div>
    </div>
  );
}
