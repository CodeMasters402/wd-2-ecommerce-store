import type { Metadata } from "next";

export const metadata: Metadata = { title: "About NorthMart" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">About NorthMart</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-slate-700">
        <p>
          NorthMart started with a simple idea: everyday essentials should be easy to buy, honestly priced and
          delivered without fuss. We stock electronics, home &amp; living, fashion, sports, beauty and toys — every
          product is checked by our team before it goes on sale.
        </p>
        <p>
          We are a small team based in Lahore, Pakistan, shipping across the country. Every order is packed by hand,
          and if something is not right, our 30-day returns policy has you covered — no questions asked.
        </p>
        <p>
          This store is also a portfolio project (WD-2): a full-stack e-commerce build with Next.js, Prisma,
          PostgreSQL, Auth.js and Stripe in test mode. The code, the architecture and the decisions behind it are
          documented in the project README.
        </p>
      </div>
    </div>
  );
}
