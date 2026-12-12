import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { toCardData } from "@/lib/products";
import { ProductCard } from "./product-card";

export interface ShopFilters {
  q?: string;
  category?: string;
  min?: number;
  max?: number;
  inStock?: boolean;
  rating?: number;
  sort?: "newest" | "price-asc" | "price-desc" | "popular";
  page?: number;
}

export const PAGE_SIZE = 12;

export async function ShopGrid({ filters, basePath }: { filters: ShopFilters; basePath: string }) {
  const page = Math.max(1, filters.page ?? 1);

  // Rating filter: product ids whose average review rating meets the minimum.
  let ratedIds: string[] | undefined;
  if (filters.rating) {
    const rows = await prisma.$queryRaw<{ productId: string }[]>`
      SELECT "productId" FROM "Review" GROUP BY "productId" HAVING AVG(rating) >= ${filters.rating}`;
    ratedIds = rows.map((r) => r.productId);
  }

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(filters.q
      ? { OR: [{ name: { contains: filters.q, mode: "insensitive" } }, { description: { contains: filters.q, mode: "insensitive" } }] }
      : {}),
    ...(filters.category ? { category: { slug: filters.category } } : {}),
    ...(filters.min !== undefined || filters.max !== undefined
      ? { price: { ...(filters.min !== undefined ? { gte: filters.min } : {}), ...(filters.max !== undefined ? { lte: filters.max } : {}) } }
      : {}),
    ...(filters.inStock ? { stock: { gt: 0 } } : {}),
    ...(ratedIds ? { id: { in: ratedIds } } : {}),
  };

  const orderBy =
    filters.sort === "price-asc"
      ? { price: "asc" as const }
      : filters.sort === "price-desc"
        ? { price: "desc" as const }
        : filters.sort === "popular"
          ? { orderItems: { _count: "desc" as const } }
          : { createdAt: "desc" as const };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { reviews: { select: { rating: true } } },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const cards = products.map((p) => toCardData(p));

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.category) params.set("category", filters.category);
    if (filters.min !== undefined) params.set("min", String(filters.min));
    if (filters.max !== undefined) params.set("max", String(filters.max));
    if (filters.inStock) params.set("inStock", "1");
    if (filters.rating) params.set("rating", String(filters.rating));
    if (filters.sort) params.set("sort", filters.sort);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `${basePath}${qs ? `?${qs}` : ""}`;
  };

  if (total === 0) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center">
        <p className="text-lg font-semibold">No products match those filters</p>
        <p className="mt-1 text-sm text-slate-500">Try clearing a filter or searching for something else.</p>
        <Link href="/products" className="mt-4 inline-block rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white">
          Clear all filters
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-slate-500">
        Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} products
      </p>
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={pageHref(page - 1)} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">← Previous</Link>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
            .map((p, i, arr) => (
              <span key={p} className="flex items-center gap-2">
                {i > 0 && arr[i - 1] !== p - 1 && <span className="text-slate-400">…</span>}
                <Link
                  href={pageHref(p)}
                  className={`rounded-lg px-3 py-2 text-sm ${p === page ? "bg-brand-600 font-semibold text-white" : "border hover:bg-slate-50"}`}
                >
                  {p}
                </Link>
              </span>
            ))}
          {page < totalPages && (
            <Link href={pageHref(page + 1)} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">Next →</Link>
          )}
        </div>
      )}
    </div>
  );
}
