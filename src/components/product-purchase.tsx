"use client";

import { useState } from "react";
import { useCart } from "./cart-provider";
import { useToast } from "./toast";
import { toggleWishlist } from "@/lib/actions/wishlist";
import { clampQty } from "@/lib/money";

export function ProductPurchase({
  product,
  wished: initialWished,
}: {
  product: { id: string; name: string; slug: string; price: number; stock: number; image: string | null };
  wished: boolean;
}) {
  const { add } = useCart();
  const toast = useToast();
  const [qty, setQty] = useState(1);
  const [wished, setWished] = useState(initialWished);
  const [adding, setAdding] = useState(false);
  const maxQty = Math.max(1, product.stock);

  async function handleAdd() {
    setAdding(true);
    const res = await add(product, qty);
    setAdding(false);
    toast(res.ok ? `Added ${qty} to cart` : res.error === "out-of-stock" ? "Sorry, this item is out of stock" : "Could not add to cart");
  }

  async function handleWishlist() {
    const res = await toggleWishlist(product.id);
    if (res.ok) {
      setWished(res.wished ?? false);
      toast(res.wished ? "Saved to wishlist" : "Removed from wishlist");
    } else {
      toast("Sign in to save items to your wishlist");
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium">Quantity</label>
        <div className="flex items-center rounded-lg border">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            aria-label="Decrease quantity"
            className="px-3 py-2 text-lg disabled:text-slate-300"
          >
            −
          </button>
          <span className="w-10 text-center font-semibold">{qty}</span>
          <button
            onClick={() => setQty((q) => clampQty(q + 1, product.stock))}
            disabled={qty >= maxQty}
            aria-label="Increase quantity"
            className="px-3 py-2 text-lg disabled:text-slate-300"
          >
            +
          </button>
        </div>
        <span className="text-sm text-slate-500">
          {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
        </span>
      </div>
      <div className="mt-4 flex gap-3">
        <button
          onClick={handleAdd}
          disabled={adding || product.stock <= 0}
          className="flex-1 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {product.stock <= 0 ? "Out of stock" : adding ? "Adding…" : "Add to cart"}
        </button>
        <button
          onClick={handleWishlist}
          className={`rounded-lg border px-5 py-3 text-sm font-semibold ${wished ? "border-red-300 bg-red-50 text-red-600" : "hover:bg-slate-50"}`}
        >
          {wished ? "♥ Saved" : "♡ Wishlist"}
        </button>
      </div>
    </div>
  );
}
