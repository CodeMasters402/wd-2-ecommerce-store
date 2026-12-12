import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { AdminLayout } from "@/components/admin-layout";
import { AdminSalesChart, type SalesPoint } from "@/components/admin-sales-chart";

export default async function AdminDashboard() {
  await requireAdmin();
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [revenueToday, revenueMonth, orderCount, customerCount, lowStock, latestOrders, paidOrders30] = await Promise.all([
    prisma.order.aggregate({ _sum: { total: true }, where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] }, createdAt: { gte: startOfToday } } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] }, createdAt: { gte: startOfMonth } } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.findMany({ where: { isActive: true, stock: { lte: 5 } }, orderBy: { stock: "asc" }, take: 10 }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { user: true, items: true } }),
    prisma.order.findMany({
      where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] }, createdAt: { gte: thirtyDaysAgo } },
      select: { total: true, createdAt: true },
    }),
  ]);

  const byDay = new Map<string, { revenue: number; orders: number }>();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    byDay.set(d.toISOString().slice(0, 10), { revenue: 0, orders: 0 });
  }
  for (const o of paidOrders30) {
    const key = o.createdAt.toISOString().slice(0, 10);
    const entry = byDay.get(key);
    if (entry) {
      entry.revenue += Number(o.total);
      entry.orders += 1;
    }
  }
  const chartData: SalesPoint[] = [...byDay.entries()].map(([date, v]) => ({
    date: date.slice(5),
    revenue: Math.round(v.revenue * 100) / 100,
    orders: v.orders,
  }));

  const cards = [
    { label: "Revenue today", value: formatPrice(Number(revenueToday._sum.total ?? 0)) },
    { label: "Revenue this month", value: formatPrice(Number(revenueMonth._sum.total ?? 0)) },
    { label: "Total orders", value: String(orderCount) },
    { label: "Customers", value: String(customerCount) },
  ];

  return (
    <AdminLayout active="/admin">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="mt-1 text-2xl font-extrabold">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border bg-white p-5">
        <h2 className="text-lg font-bold">Sales — last 30 days</h2>
        <div className="mt-4">
          <AdminSalesChart data={chartData} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Latest orders</h2>
            <Link href="/admin/orders" className="text-sm font-medium text-brand-600 hover:underline">View all →</Link>
          </div>
          {latestOrders.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No orders yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {latestOrders.map((o) => (
                <li key={o.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                  <Link href={`/admin/orders/${o.id}`} className="font-medium hover:text-brand-600">
                    {o.orderNumber}
                  </Link>
                  <span className="text-slate-500">{o.user.email}</span>
                  <span className="font-semibold">{formatPrice(Number(o.total))}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold">{o.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Low stock (≤ 5)</h2>
            <Link href="/admin/products" className="text-sm font-medium text-brand-600 hover:underline">Manage products →</Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Nothing is running low.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                  <Link href={`/admin/products/${p.id}`} className="font-medium hover:text-brand-600">{p.name}</Link>
                  <span className={`font-semibold ${p.stock === 0 ? "text-red-600" : "text-amber-600"}`}>
                    {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
