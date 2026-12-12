"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { formatPrice } from "@/lib/money";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT_RATE } from "@/lib/store";

export default function CartPage() {
  const { lines, subtotal, updateQty, remove, loaded } = useCart();
  const shipping = subtotal <= 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_RATE;
  const total = subtotal + shipping;

  if (!loaded) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-3xl font-bold">Your cart</h1>
        <div className="mt-6 space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-slate-500">Browse the shop and add something you like.</p>
        <Link href="/products" className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">Your cart</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <ul className="space-y-4 lg:col-span-2">
          {lines.map((line) => (
            <li key={line.productId} className="flex gap-4 rounded-xl border bg-white p-4">
              <Link href={`/products/${line.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {line.image && <Image src={line.image} alt={line.name} fill sizes="96px" className="object-cover" />}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${line.slug}`} className="font-semibold hover:text-brand-600">
                  {line.name}
                </Link>
                <p className="text-sm text-slate-500">{formatPrice(line.price)} each</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded-lg border">
                    <button onClick={() => updateQty(line.productId, line.quantity - 1)} aria-label="Decrease quantity" className="px-2.5 py-1">−</button>
                    <span className="w-8 text-center text-sm font-semibold">{line.quantity}</span>
                    <button
                      onClick={() => updateQty(line.productId, line.quantity + 1)}
                      disabled={line.quantity >= line.stock}
                      aria-label="Increase quantity"
                      className="px-2.5 py-1 disabled:text-slate-300"
                    >
                      +
                    </button>
                  </div>
                  <button onClick={() => remove(line.productId)} className="text-sm text-red-600 hover:underline">
                    Remove
                  </button>
                  {line.quantity >= line.stock && line.stock > 0 && (
                    <span className="text-xs text-amber-600">Max stock reached</span>
                  )}
                </div>
              </div>
              <p className="font-bold">{formatPrice(line.price * line.quantity)}</p>
            </li>
          ))}
        </ul>
        <div className="h-fit rounded-xl border bg-white p-5">
          <h2 className="text-lg font-bold">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-medium">{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Shipping</dt>
              <dd className="font-medium">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-slate-500">
                Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping.
              </p>
            )}
            <div className="flex justify-between border-t pt-2 text-base font-bold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
          </dl>
          <Link href="/checkout" className="mt-5 block rounded-lg bg-brand-600 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-brand-700">
            Checkout
          </Link>
          <Link href="/products" className="mt-2 block text-center text-sm text-slate-500 hover:underline">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
