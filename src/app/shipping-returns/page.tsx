import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shipping & returns — NorthMart" };

export default function ShippingReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">Shipping &amp; returns</h1>
      <h2 className="mt-8 text-xl font-bold">Shipping</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
        <li>Standard shipping is $4.99 per order — free on all orders over $75.</li>
        <li>Orders placed before 2pm ship the same working day; delivery takes 2–4 working days nationwide.</li>
        <li>You can track every order in My account → Orders, with live status from Paid to Delivered.</li>
      </ul>
      <h2 className="mt-8 text-xl font-bold">Returns</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700">
        <li>30-day returns, no questions asked. The product must be unused and in its original packaging.</li>
        <li>To start a return, email admin@northmart.store with your order number — we reply with a return label.</li>
        <li>Refunds are issued to the original payment method within 5 working days of the returned item arriving.</li>
        <li>Damaged or faulty items are always refunded or replaced, including return shipping.</li>
      </ul>
    </div>
  );
}
