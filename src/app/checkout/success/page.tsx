import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const sp = await searchParams;
  const sessionId = sp.session_id;
  const order = sessionId
    ? await prisma.order.findFirst({
        where: { stripeSessionId: sessionId },
        include: { items: true },
      })
    : null;

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold">Thank you!</h1>
        <p className="mt-2 text-slate-500">We could not find that order. If you just paid, give it a few seconds and check My account → Orders.</p>
        <Link href="/account?tab=orders" className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white">
          View my orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">✓</div>
      <h1 className="mt-4 text-3xl font-bold">Thank you for your order!</h1>
      <p className="mt-2 text-slate-600">
        Order <span className="font-semibold text-slate-900">{order.orderNumber}</span> is{" "}
        <span className="font-semibold text-slate-900">{order.status.toLowerCase()}</span>.
        {order.status === "PENDING" && " We are confirming your payment — this usually takes a few seconds."}
        {" "}A confirmation email is on its way.
      </p>
      <div className="mx-auto mt-8 max-w-md rounded-xl border bg-white p-5 text-left">
        <h2 className="font-bold">Order summary</h2>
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
        <p className="mt-3 text-xs text-slate-500">
          Deliver to: {order.shippingName}, {order.shippingStreet}, {order.shippingCity} {order.shippingPostal}, {order.shippingCountry}
        </p>
      </div>
      <div className="mt-8 flex justify-center gap-3">
        <Link href={`/account/orders/${order.id}`} className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white">
          Track order
        </Link>
        <Link href="/products" className="rounded-full border px-6 py-3 text-sm font-semibold">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
