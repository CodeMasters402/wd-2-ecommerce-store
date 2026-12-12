import Link from "next/link";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
];

export function AdminLayout({ children, active }: { children: React.ReactNode; active: string }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-bold">Admin</h1>
        <Link href="/" className="text-sm text-brand-600 hover:underline">
          ← Back to store
        </Link>
      </div>
      <nav className="mt-4 flex flex-wrap gap-1 border-b">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`px-4 py-2 text-sm font-semibold ${
              active === l.href ? "border-b-2 border-brand-600 text-brand-700" : "text-slate-500"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="mt-6">{children}</div>
    </div>
  );
}
