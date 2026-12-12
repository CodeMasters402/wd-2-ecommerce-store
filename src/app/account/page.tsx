import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { ProfileForms } from "@/components/profile-forms";
import { AddressManager } from "@/components/address-manager";
import { ProductCard } from "@/components/product-card";
import { toCardData } from "@/lib/products";

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "addresses", label: "Addresses" },
  { id: "orders", label: "Orders" },
  { id: "wishlist", label: "Wishlist" },
] as const;

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-violet-100 text-violet-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await requireUser();
  const sp = await searchParams;
  const tab = TABS.some((t) => t.id === sp.tab) ? (sp.tab as (typeof TABS)[number]["id"]) : "profile";
  const userId = session.user.id;

  const [user, addresses, orders, wishlist] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] }),
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.wishlistItem.findMany({
      where: { userId },
      include: { product: { include: { reviews: { select: { rating: true } } } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">My account</h1>
      <p className="mt-1 text-slate-500">Signed in as {user.email}{user.role === "ADMIN" ? " · Admin" : ""}</p>

      <div className="mt-6 flex gap-1 border-b">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/account?tab=${t.id}`}
            className={`px-4 py-2 text-sm font-semibold ${tab === t.id ? "border-b-2 border-brand-600 text-brand-700" : "text-slate-500"}`}
          >
            {t.label}
            {t.id === "orders" && orders.length > 0 && ` (${orders.length})`}
            {t.id === "wishlist" && wishlist.length > 0 && ` (${wishlist.length})`}
          </Link>
        ))}
      </div>

      <div className="mt-6">
        {tab === "profile" && (
          <ProfileForms name={user.name ?? ""} email={user.email} hasPassword={!!user.passwordHash} />
        )}

        {tab === "addresses" && <AddressManager addresses={addresses} />}

        {tab === "orders" && (
          <div>
            {orders.length === 0 ? (
              <p className="rounded-xl border bg-white p-5 text-sm text-slate-500">
                You have no orders yet. <Link href="/products" className="font-medium text-brand-600 hover:underline">Start shopping</Link>
              </p>
            ) : (
              <ul className="space-y-3">
                {orders.map((o) => (
                  <li key={o.id} className="rounded-xl border bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <Link href={`/account/orders/${o.id}`} className="font-semibold hover:text-brand-600">
                          {o.orderNumber}
                        </Link>
                        <span className="ml-2 text-sm text-slate-500">
                          {new Date(o.createdAt).toLocaleDateString()} · {o.items.length} item{o.items.length === 1 ? "" : "s"} · {formatPrice(Number(o.total))}
                        </span>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[o.status]}`}>{o.status}</span>
                    </div>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      {o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "wishlist" && (
          <div>
            {wishlist.length === 0 ? (
              <p className="rounded-xl border bg-white p-5 text-sm text-slate-500">
                Your wishlist is empty. Tap the ♡ on any product to save it here.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {wishlist.map((w) => (
                  <ProductCard key={w.id} product={toCardData(w.product, new Set([w.productId]))} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
