import { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ShopGrid, type ShopFilters as ShopFilterValues } from "@/components/shop-grid";
import { ShopFilters, SortSelect } from "@/components/shop-filters";

export const metadata: Metadata = { title: "Shop all products — NorthMart" };

function parseFilters(sp: Record<string, string | string[] | undefined>): ShopFilterValues {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const num = (k: string) => {
    const v = one(k);
    if (!v) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };
  const sort = one("sort");
  return {
    q: one("q"),
    category: one("category"),
    min: num("min"),
    max: num("max"),
    inStock: one("inStock") === "1",
    rating: num("rating"),
    sort: sort === "price-asc" || sort === "price-desc" || sort === "popular" ? sort : "newest",
    page: num("page") ?? 1,
  };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  const current = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (typeof v === "string") current.set(k, v);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">Shop</h1>
      <p className="mt-1 text-slate-500">Browse the full catalogue — filter, sort and search.</p>
      <div className="mt-6 flex gap-8">
        <div className="w-64 shrink-0">
          <ShopFilters categories={categories} searchParams={sp} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-end gap-2">
            <label htmlFor="sort" className="text-sm text-slate-500">Sort by</label>
            <Suspense>
              <SortSelect sort={current.get("sort") ?? "newest"} />
            </Suspense>
          </div>
          <ShopGrid filters={filters} basePath="/products" />
        </div>
      </div>
    </div>
  );
}
