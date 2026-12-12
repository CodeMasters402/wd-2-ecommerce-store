import { prisma } from "./prisma";
import type { ProductCardData } from "@/components/product-card";
import { averageRating } from "@/components/rating-stars";

export type ProductWithReviews = {
  id: string;
  name: string;
  slug: string;
  price: unknown;
  compareAtPrice: unknown;
  stock: number;
  images: string[];
  reviews: { rating: number }[];
};

export function toCardData(p: ProductWithReviews, wishedIds?: Set<string>): ProductCardData {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    compareAtPrice: p.compareAtPrice === null ? null : Number(p.compareAtPrice),
    stock: p.stock,
    images: p.images,
    avgRating: averageRating(p.reviews),
    reviewCount: p.reviews.length,
    wished: wishedIds ? wishedIds.has(p.id) : undefined,
  };
}

const cardInclude = { reviews: { select: { rating: true } } } as const;

export async function getNewArrivals(limit = 8): Promise<ProductCardData[]> {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: cardInclude,
  });
  return products.map((p) => toCardData(p));
}

export async function getBestSellers(limit = 8): Promise<ProductCardData[]> {
  const top = await prisma.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: limit,
  });
  const ids = top.map((t) => t.productId).filter((id): id is string => id !== null);
  if (ids.length === 0) return getNewArrivals(limit);
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    include: cardInclude,
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => !!p).map((p) => toCardData(p));
}

export async function getWishedIds(userId: string | null): Promise<Set<string>> {
  if (!userId) return new Set();
  const items = await prisma.wishlistItem.findMany({ where: { userId }, select: { productId: true } });
  return new Set(items.map((i) => i.productId));
}
