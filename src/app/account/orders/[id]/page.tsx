import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";

const STEPS = ["PENDING", "PAID", "SHIPPED", "DELIVERED"] as const;

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireUser();
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { id, userId: session.user.id },
    include: { items: true },
  });
  if (!order) notFound();

  const currentStep = order.status === "CANCELLED" ? -1 : STEPS.indexOf(order.status as (typeof STEPS)[number]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/account?tab=orders" className="text-sm text-brand-600 hover:underline">← Back to orders</Link>
      <h1 className="mt-3 text-3xl font-bold">Order {order.orderNumber}</h1>
      <p className="mt-1 text-sm text-slate-500">
        Placed {new Date(order.createdAt).toLocaleString()} · Status: <strong className="text-slate-900">{order.status}</strong>
      </p>

      {/* Status timeline */}
      {order.status === "CANCELLED" ? (
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">This order was cancelled.</p>
      ) : (
        <ol className="mt-6 flex items-center gap-0">
          {STEPS.map((step, i) => (
            <li key={step} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${i <= currentStep ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {i <= currentStep ? "✓" : i + 1}
                </span>
                <span className={`mt-1 text-xs font-medium ${i <= currentStep ? "text-slate-900" : "text-slate-400"}`}>{step}</span>
              </div>
              {i < STEPS.length - 1 && <span className={`mx-2 h-0.5 flex-1 ${i < currentStep ? "bg-brand-600" : "bg-slate-200"}`} />}
            </li>
          ))}
        </ol>
      )}

      <div className="mt-8 rounded-xl border bg-white p-5">
        <h2 className="font-bold">Items</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>{item.name} × {item.quantity}</span>
              <span className="font-medium">{formatPrice(Number(item.price) * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd>{formatPrice(Number(order.subtotal))}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Shipping</dt><dd>{Number(order.shipping) === 0 ? "Free" : formatPrice(Number(order.shipping))}</dd></div>
          <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{formatPrice(Number(order.total))}</dd></div>
        </dl>
      </div>

      <div className="mt-4 rounded-xl border bg-white p-5 text-sm">
        <h2 className="font-bold">Shipping address</h2>
        <p className="mt-2 text-slate-600">
          {order.shippingName}<br />
          {order.shippingStreet}, {order.shippingCity} {order.shippingPostal}, {order.shippingCountry}<br />
          {order.shippingPhone}
        </p>
      </div>
    </div>
  );
}
