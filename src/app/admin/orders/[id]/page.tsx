import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { AdminLayout } from "@/components/admin-layout";
import { AdminOrderStatusForm } from "@/components/admin-order-status-form";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { user: true, items: true },
  });
  if (!order) notFound();

  return (
    <AdminLayout active="/admin/orders">
      <h2 className="text-xl font-bold">Order {order.orderNumber}</h2>
      <p className="mt-1 text-sm text-slate-500">
        Placed {new Date(order.createdAt).toLocaleString()} · Customer: {order.user.name ?? order.user.email} ({order.user.email})
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 lg:col-span-2">
          <h3 className="font-bold">Items</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between border-b pb-2 last:border-0">
                <span>{item.name} × {item.quantity} <span className="text-slate-400">({formatPrice(Number(item.price))} each)</span></span>
                <span className="font-medium">{formatPrice(Number(item.price) * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd>{formatPrice(Number(order.subtotal))}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Shipping</dt><dd>{Number(order.shipping) === 0 ? "Free" : formatPrice(Number(order.shipping))}</dd></div>
            <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{formatPrice(Number(order.total))}</dd></div>
          </dl>
          {order.stripeSessionId && (
            <p className="mt-3 text-xs text-slate-400">Stripe session: {order.stripeSessionId}</p>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border bg-white p-5 text-sm">
            <h3 className="font-bold">Ship to</h3>
            <p className="mt-2 text-slate-600">
              {order.shippingName}<br />
              {order.shippingStreet}, {order.shippingCity} {order.shippingPostal}, {order.shippingCountry}<br />
              {order.shippingPhone}
            </p>
          </div>
          <div className="rounded-xl border bg-white p-5">
            <h3 className="font-bold">Status</h3>
            <AdminOrderStatusForm orderId={order.id} currentStatus={order.status} />
            <p className="mt-3 text-xs text-slate-500">
              Changing the status emails the customer (via Resend when configured).
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
