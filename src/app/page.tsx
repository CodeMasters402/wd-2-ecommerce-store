import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getNewArrivals, getBestSellers } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { NewsletterBox } from "@/components/newsletter-box";

export default async function Home() {
  const [categories, newArrivals, bestSellers] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    getNewArrivals(8),
    getBestSellers(8),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4">
      {/* Hero banner */}
      <section className="mt-6 overflow-hidden rounded-2xl bg-gradient-to-r from-brand-700 to-brand-500 text-white">
        <div className="flex flex-col gap-6 px-6 py-12 md:flex-row md:items-center md:justify-between md:px-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-100">Winter sale — up to 40% off</p>
            <h1 className="mt-2 max-w-xl text-4xl font-extrabold leading-tight md:text-5xl">
              Everyday essentials, delivered to your door.
            </h1>
            <p className="mt-3 max-w-lg text-brand-100">
              Electronics, home, fashion, sports, beauty and toys — quality picks at honest prices, with free shipping over $75.
            </p>
            <div className="mt-6 flex gap-3">
              <Link href="/products" className="rounded-full bg-white px-6 py-3 text-sm font-bold text-brand-700 hover:bg-brand-50">
                Shop now
              </Link>
              <Link href="/products?sort=newest" className="rounded-full border border-white/60 px-6 py-3 text-sm font-semibold hover:bg-white/10">
                New arrivals
              </Link>
            </div>
          </div>
          <div className="hidden shrink-0 md:block">
            <Image
              src="https://picsum.photos/seed/northmart-hero/640/420"
              alt="Featured products at NorthMart"
              width={640}
              height={420}
              className="rounded-xl shadow-lg"
              priority
            />
          </div>
        </div>
      </section>

      {/* Category tiles */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold">Shop by category</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="group overflow-hidden rounded-xl border bg-white shadow-sm hover:shadow-md">
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                {c.image && (
                  <Image src={c.image} alt={c.name} fill sizes="200px" className="object-cover transition group-hover:scale-105" />
                )}
              </div>
              <p className="p-3 text-center text-sm font-semibold">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold">New arrivals</h2>
          <Link href="/products?sort=newest" className="text-sm font-medium text-brand-600 hover:underline">
            View all →
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Best sellers */}
      <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold">Best sellers</h2>
          <Link href="/products?sort=popular" className="text-sm font-medium text-brand-600 hover:underline">
            View all →
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <div className="mt-12">
        <NewsletterBox />
      </div>
    </div>
  );
}
