import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-3xl font-bold">This page is not on the shelf</h1>
      <p className="mt-2 text-slate-500">The page you are looking for does not exist or was moved.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white">
          Back to home
        </Link>
        <Link href="/products" className="rounded-full border px-6 py-3 text-sm font-semibold">
          Browse the shop
        </Link>
      </div>
    </div>
  );
}
