"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useCart } from "./cart-provider";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop All", href: "/products" },
  { label: "Electronics", href: "/category/electronics" },
  { label: "Fashion", href: "/category/fashion" },
  { label: "Home & Living", href: "/category/home-living" },
  { label: "Sports & Outdoors", href: "/category/sports-outdoors" },
  { label: "Beauty", href: "/category/beauty" },
  { label: "Toys & Games", href: "/category/toys-games" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const { data: session, status } = useSession();
  const { count } = useCart();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-center gap-2 py-3">
          <Link href="/" className="shrink-0 text-xl font-extrabold tracking-tight text-brand-700">
            NorthMart
          </Link>
          <nav className="ml-1 hidden items-center gap-0.5 text-sm font-medium lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="shrink-0 whitespace-nowrap rounded-lg px-2 py-2 text-slate-700 hover:bg-slate-100 hover:text-brand-700"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <form onSubmit={onSearch} className="ml-auto hidden min-w-0 flex-1 md:block md:max-w-xs">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products…"
              className="w-full rounded-full border px-4 py-2 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </form>
          <button
            onClick={() => setMobileNavOpen((o) => !o)}
            className="ml-auto rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 md:ml-0 lg:hidden"
          >
            ☰ Menu
          </button>
          <nav className="flex items-center gap-1 text-sm sm:gap-2">
            <Link href="/cart" className="relative rounded-lg px-2 py-2 hover:bg-slate-100 sm:px-3">
              Cart
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>
            {status === "authenticated" ? (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="rounded-lg px-2 py-2 font-medium hover:bg-slate-100 sm:px-3"
                >
                  {session?.user?.name?.split(" ")[0] ?? "Account"} ▾
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-1 w-48 rounded-xl border bg-white py-1 shadow-lg">
                    <Link href="/account" className="block px-4 py-2 hover:bg-slate-50" onClick={() => setMenuOpen(false)}>
                      My account
                    </Link>
                    <Link href="/account?tab=orders" className="block px-4 py-2 hover:bg-slate-50" onClick={() => setMenuOpen(false)}>
                      My orders
                    </Link>
                    <Link href="/account?tab=wishlist" className="block px-4 py-2 hover:bg-slate-50" onClick={() => setMenuOpen(false)}>
                      Wishlist
                    </Link>
                    {session?.user?.role === "ADMIN" && (
                      <Link href="/admin" className="block px-4 py-2 font-medium text-brand-700 hover:bg-slate-50" onClick={() => setMenuOpen(false)}>
                        Admin dashboard
                      </Link>
                    )}
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="block w-full px-4 py-2 text-left hover:bg-slate-50"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="rounded-lg bg-brand-600 px-3 py-2 font-semibold text-white hover:bg-brand-700">
                Sign in
              </Link>
            )}
          </nav>
        </div>
        <form onSubmit={onSearch} className="pb-3 md:hidden">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products…"
            className="w-full rounded-full border px-4 py-2 text-sm outline-none focus:border-brand-500"
          />
        </form>
        {mobileNavOpen && (
          <nav className="grid grid-cols-2 gap-1 border-t pb-3 pt-2 lg:hidden">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                onClick={() => setMobileNavOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
