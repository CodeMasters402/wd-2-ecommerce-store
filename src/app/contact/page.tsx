import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Contact us — NorthMart" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">Contact us</h1>
      <p className="mt-2 text-slate-600">
        Questions about an order, a return or a product? Send us a message — we reply within one business day.
        You can also email us at <a href="mailto:admin@northmart.store" className="font-medium text-brand-600 hover:underline">admin@northmart.store</a>.
      </p>
      <div className="mt-6">
        <ContactForm />
      </div>
    </div>
  );
}
