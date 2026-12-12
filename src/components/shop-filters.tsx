"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

function FilterForm({ categories, current }: { categories: CategoryOption[]; current: URLSearchParams }) {
  return (
    <form method="get" action="/products" className="space-y-5">
      <div>
        <label className="text-sm font-semibold">Search</label>
        <input
          name="q"
          defaultValue={current.get("q") ?? ""}
          placeholder="Search products…"
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500"
        />
      </div>
      <div>
        <label className="text-sm font-semibold">Category</label>
        <select
          name="category"
          defaultValue={current.get("category") ?? ""}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-semibold">Price range (USD)</label>
        <div className="mt-1 flex items-center gap-2">
          <input
            name="min"
            type="number"
            min={0}
            defaultValue={current.get("min") ?? ""}
            placeholder="Min"
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
          <span className="text-slate-400">–</span>
          <input
            name="max"
            type="number"
            min={0}
            defaultValue={current.get("max") ?? ""}
            placeholder="Max"
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="inStock" value="1" defaultChecked={current.get("inStock") === "1"} className="h-4 w-4 accent-brand-600" />
        In stock only
      </label>
      <div>
        <label className="text-sm font-semibold">Minimum rating</label>
        <select
          name="rating"
          defaultValue={current.get("rating") ?? ""}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500"
        >
          <option value="">Any rating</option>
          <option value="4">4★ &amp; up</option>
          <option value="5">5★ only</option>
        </select>
      </div>
      <button type="submit" className="w-full rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
        Apply filters
      </button>
      <Link href="/products" className="block text-center text-sm text-slate-500 hover:underline">
        Clear all
      </Link>
    </form>
  );
}

export function SortSelect({ sort }: { sort: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    if (e.target.value) params.set("sort", e.target.value);
    else params.delete("sort");
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  }
  return (
    <select
      value={sort}
      onChange={onChange}
      aria-label="Sort products"
      className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500"
    >
      <option value="newest">Newest</option>
      <option value="price-asc">Price: low to high</option>
      <option value="price-desc">Price: high to low</option>
      <option value="popular">Most popular</option>
    </select>
  );
}

export function ShopFilters({ categories, searchParams }: { categories: CategoryOption[]; searchParams: Record<string, string | string[] | undefined> }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const current = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParams)) {
    if (typeof v === "string") current.set(k, v);
  }
  return (
    <>
      <button
        onClick={() => setDrawerOpen(true)}
        className="mb-4 w-full rounded-lg border px-4 py-2 text-sm font-semibold lg:hidden"
      >
        Filters
      </button>
      <aside className="hidden lg:block">
        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-4 text-base font-bold">Filters</h2>
          <FilterForm categories={categories} current={current} />
        </div>
      </aside>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-80 max-w-[85vw] overflow-y-auto bg-white p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Filters</h2>
              <button onClick={() => setDrawerOpen(false)} className="rounded-lg border px-3 py-1 text-sm">Close ✕</button>
            </div>
            <FilterForm categories={categories} current={current} />
          </div>
        </div>
      )}
    </>
  );
}
