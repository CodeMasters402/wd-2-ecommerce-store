import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, discountPercent } from "@/lib/money";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchase } from "@/components/product-purchase";
import { ProductCard } from "@/components/product-card";
import { RatingStars, averageRating } from "@/components/rating-stars";
import { ReviewForm } from "@/components/review-form";
import { ProductTabs } from "@/components/product-tabs";
import { toCardData } from "@/lib/products";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug }, select: { name: true, description: true, images: true } });
  if (!product) return { title: "Product not found — NorthMart" };
  return {
    title: `${product.name} — NorthMart`,
    description: product.description.slice(0, 160),
    openGraph: { title: product.name, description: product.description.slice(0, 160), images: product.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!product || !product.isActive) notFound();

  const avg = averageRating(product.reviews);
  const discount = discountPercent(Number(product.price), product.compareAtPrice ? Number(product.compareAtPrice) : null);
  const lowStock = product.stock > 0 && product.stock <= 5;

  const wished = session?.user?.id
    ? !!(await prisma.wishlistItem.findUnique({
        where: { userId_productId: { userId: session.user.id, productId: product.id } },
      }))
    : false;

  // Can this user review? Only if they bought it in a PAID+ order.
  let canReview = false;
  if (session?.user?.id) {
    const bought = await prisma.orderItem.findFirst({
      where: { productId: product.id, order: { userId: session.user.id, status: { in: ["PAID", "SHIPPED", "DELIVERED"] } } },
    });
    canReview = !!bought;
  }

  const related = await prisma.product.findMany({
    where: { categoryId: product.categoryId, isActive: true, NOT: { id: product.id } },
    take: 4,
    include: { reviews: { select: { rating: true } } },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="text-sm text-slate-500">
        <Link href="/" className="hover:underline">Home</Link> /{" "}
        <Link href="/products" className="hover:underline">Shop</Link> /{" "}
        <Link href={`/category/${product.category.slug}`} className="hover:underline">{product.category.name}</Link> /{" "}
        <span className="text-slate-900">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />
        <div>
          <h1 className="text-3xl font-bold leading-tight">{product.name}</h1>
          <div className="mt-2 flex items-center gap-2">
            <RatingStars rating={avg} />
            <span className="text-sm text-slate-500">
              {avg > 0 ? `${avg.toFixed(1)} · ` : ""}{product.reviews.length} review{product.reviews.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">{formatPrice(Number(product.price))}</span>
            {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
              <span className="text-lg text-slate-400 line-through">{formatPrice(Number(product.compareAtPrice))}</span>
            )}
            {discount !== null && (
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-sm font-semibold text-red-700">Save {discount}%</span>
            )}
          </div>
          <p className="mt-2 text-sm">
            {product.stock <= 0 ? (
              <span className="font-semibold text-red-600">Out of stock</span>
            ) : lowStock ? (
              <span className="font-semibold text-amber-600">Only {product.stock} left — order soon</span>
            ) : (
              <span className="font-semibold text-green-700">In stock</span>
            )}
          </p>
          <div className="mt-6">
            <ProductPurchase
              product={{
                id: product.id,
                name: product.name,
                slug: product.slug,
                price: Number(product.price),
                stock: product.stock,
                image: product.images[0] ?? null,
              }}
              wished={wished}
            />
          </div>
          <div className="mt-6 text-sm text-slate-500">
            <p>Free shipping on orders over $75 · 30-day returns · 1-year warranty on electronics</p>
          </div>
        </div>
      </div>

      <ProductTabs description={product.description} specifications={product.specifications} />

      {/* Reviews */}
      <section className="mt-10">
        <h2 className="text-2xl font-bold">Reviews ({product.reviews.length})</h2>
        {product.reviews.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No reviews yet — be the first to review this product after you buy it.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {product.reviews.map((r) => (
              <li key={r.id} className="rounded-xl border bg-white p-4">
                <div className="flex items-center gap-2">
                  <RatingStars rating={r.rating} size="sm" />
                  <span className="text-sm font-semibold">{r.user.name ?? "Customer"}</span>
                  <span className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
              </li>
            ))}
          </ul>
        )}
        {session?.user?.id ? (
          canReview ? (
            <ReviewForm productId={product.id} />
          ) : (
            <p className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
              You can write a review once you have bought this product.
            </p>
          )
        ) : (
          <p className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <Link href="/login" className="font-medium text-brand-600 hover:underline">Sign in</Link> to write a review after you buy this product.
          </p>
        )}
      </section>

      {/* You may also like */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold">You may also like</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={toCardData(p)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
