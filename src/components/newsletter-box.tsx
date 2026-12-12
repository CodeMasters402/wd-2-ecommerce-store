"use client";

import { useState } from "react";

export function NewsletterBox() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return;
    setDone(true);
  }

  return (
    <section className="rounded-2xl bg-brand-600 px-6 py-10 text-center text-white">
      <h2 className="text-2xl font-bold">Get 10% off your first order</h2>
      <p className="mt-2 text-brand-100">Join the NorthMart newsletter for deals, new arrivals and restock alerts. No spam, unsubscribe anytime.</p>
      {done ? (
        <p className="mx-auto mt-5 max-w-md rounded-lg bg-white/15 px-4 py-3 text-sm font-medium">
          Thanks — you are on the list. Your 10% welcome code is on its way to {email}.
        </p>
      ) : (
        <form onSubmit={subscribe} className="mx-auto mt-5 flex max-w-md gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="flex-1 rounded-full px-4 py-2.5 text-sm text-slate-900 outline-none"
          />
          <button type="submit" className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold hover:bg-slate-800">
            Subscribe
          </button>
        </form>
      )}
    </section>
  );
}
