"use client";

import { useState } from "react";
import { sendContactMessage } from "@/lib/actions/contact";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ emailed: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await sendContactMessage({ name, email, subject, message });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "Could not send your message");
      return;
    }
    setResult({ emailed: res.emailed ?? false });
  }

  if (result) {
    return (
      <p className="rounded-xl border bg-green-50 px-4 py-4 text-sm text-green-800">
        Thanks, {name} — your message has been received.
        {result.emailed
          ? " We will reply to your email within one business day."
          : " (Demo note: no email provider is configured for this store, so the message was logged on the server instead of emailed.)"}
      </p>
    );
  }

  const inputCls = "mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500";
  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium">Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">Subject</label>
        <input required value={subject} onChange={(e) => setSubject(e.target.value)} className={inputCls} placeholder="Order question, return, product enquiry…" />
      </div>
      <div>
        <label className="text-sm font-medium">Message</label>
        <textarea required minLength={10} rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className={inputCls} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={busy} className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300">
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
