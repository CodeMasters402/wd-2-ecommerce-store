import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-slate-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-4">
        <div>
          <p className="text-lg font-extrabold text-brand-700">NorthMart</p>
          <p className="mt-2 text-sm text-slate-500">Everyday essentials, delivered. Electronics, home, fashion, sports, beauty and toys — all in one place.</p>
        </div>
        <div>
          <p className="font-semibold">Shop</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li><Link href="/products" className="hover:text-brand-600">All products</Link></li>
            <li><Link href="/products?sort=popular" className="hover:text-brand-600">Best sellers</Link></li>
            <li><Link href="/products?sort=newest" className="hover:text-brand-600">New arrivals</Link></li>
            <li><Link href="/cart" className="hover:text-brand-600">Your cart</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Help</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li><Link href="/shipping-returns" className="hover:text-brand-600">Shipping &amp; returns</Link></li>
            <li><Link href="/about" className="hover:text-brand-600">About us</Link></li>
            <li><Link href="/contact" className="hover:text-brand-600">Contact</Link></li>
            <li><Link href="/privacy" className="hover:text-brand-600">Privacy policy</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Your account</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li><Link href="/login" className="hover:text-brand-600">Sign in</Link></li>
            <li><Link href="/register" className="hover:text-brand-600">Create account</Link></li>
            <li><Link href="/account?tab=orders" className="hover:text-brand-600">Track an order</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-slate-400">
        © 2026 NorthMart — demo store built for portfolio project WD-2. Payments run in Stripe test mode; no real money moves here.
      </div>
    </footer>
  );
}
