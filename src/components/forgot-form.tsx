"use client";

import { useState } from "react";
import { requestPasswordReset } from "@/lib/actions/auth-actions";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await requestPasswordReset(email);
    setBusy(false);
    setDone(true);
  }

  if (done) {
    return (
      <p className="mt-8 rounded-xl border bg-white p-6 text-sm text-slate-700">
        If an account exists for <strong>{email}</strong>, a password-reset link has been sent to it.
        The link expires in 1 hour.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-xl border bg-white p-6">
      <div>
        <label htmlFor="forgot-email" className="text-sm font-medium">Email</label>
        <input id="forgot-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" placeholder="you@example.com" />
      </div>
      <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300">
        {busy ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}
