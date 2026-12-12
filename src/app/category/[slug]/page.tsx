import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ShopGrid, type ShopFilters } from "@/components/shop-grid";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const page = Number(typeof sp.page === "string" ? sp.page : 1) || 1;
  const sort = typeof sp.sort === "string" ? sp.sort : undefined;
  const filters: ShopFilters = {
    category: slug,
    sort: sort === "price-asc" || sort === "price-desc" || sort === "popular" ? sort : "newest",
    page,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">{category.name}</h1>
      {category.description && <p className="mt-1 text-slate-500">{category.description}</p>}
      <div className="mt-6">
        <ShopGrid filters={filters} basePath={`/category/${slug}`} />
      </div>
    </div>
  );
}
