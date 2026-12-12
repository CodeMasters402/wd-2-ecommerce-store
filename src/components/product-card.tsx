"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "./cart-provider";
import { useToast } from "./toast";
import { toggleWishlist } from "@/lib/actions/wishlist";
import { formatPrice, discountPercent } from "@/lib/money";
import { RatingStars } from "./rating-stars";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  images: string[];
  avgRating: number;
  reviewCount: number;
  wished?: boolean;
}

export function ProductCard({ product, showWishlist = true }: { product: ProductCardData; showWishlist?: boolean }) {
  const { add } = useCart();
  const toast = useToast();
  const [wished, setWished] = useState(product.wished ?? false);
  const [adding, setAdding] = useState(false);
  const discount = discountPercent(product.price, product.compareAtPrice);
  const image = product.images[0] ?? "https://picsum.photos/seed/northmart-placeholder/800/800";

  async function handleAdd() {
    setAdding(true);
    const res = await add(
      { id: product.id, name: product.name, slug: product.slug, price: product.price, stock: product.stock, image },
      1
    );
    setAdding(false);
    toast(res.ok ? "Added to cart" : res.error === "out-of-stock" ? "Sorry, this item is out of stock" : "Could not add to cart");
  }

  async function handleWishlist() {
    const res = await toggleWishlist(product.id);
    if (res.ok) {
      setWished(res.wished ?? false);
      toast(res.wished ? "Saved to wishlist" : "Removed from wishlist");
    } else if (res.error === "not-logged-in") {
      toast("Sign in to save items to your wishlist");
    }
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-slate-100">
        <Image
          src={image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition group-hover:scale-105"
        />
        {discount !== null && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
            -{discount}%
          </span>
        )}
        {product.stock <= 0 && (
          <span className="absolute inset-x-0 bottom-0 bg-slate-900/70 py-1 text-center text-xs font-semibold text-white">
            Out of stock
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <Link href={`/products/${product.slug}`} className="line-clamp-2 text-sm font-medium leading-snug hover:text-brand-600">
          {product.name}
        </Link>
        <div className="flex items-center gap-1">
          <RatingStars rating={product.avgRating} size="sm" />
          <span className="text-xs text-slate-500">({product.reviewCount})</span>
        </div>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-base font-bold">{formatPrice(product.price)}</span>
          {product.compareAtPrice !== null && product.compareAtPrice > product.price && (
            <span className="text-sm text-slate-400 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>
        <div className="mt-2 flex gap-2">
          <button
            onClick={handleAdd}
            disabled={adding || product.stock <= 0}
            className="flex-1 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {product.stock <= 0 ? "Out of stock" : adding ? "Adding…" : "Add to cart"}
          </button>
          {showWishlist && (
            <button
              onClick={handleWishlist}
              aria-label="Add to wishlist"
              className={`rounded-lg border px-3 py-2 text-sm ${wished ? "border-red-300 bg-red-50 text-red-600" : "hover:bg-slate-50"}`}
            >
              {wished ? "♥" : "♡"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
