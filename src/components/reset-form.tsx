"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPassword } from "@/lib/actions/auth-actions";

export function ResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await resetPassword(token, password);
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "Could not reset your password");
      return;
    }
    router.push("/login");
  }

  if (!token) {
    return <p className="mt-8 rounded-xl border bg-white p-6 text-sm text-red-700">This reset link is missing its token. Please request a new reset link.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-xl border bg-white p-6">
      <div>
        <label htmlFor="reset-password" className="text-sm font-medium">New password</label>
        <input id="reset-password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" placeholder="At least 8 characters" />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300">
        {busy ? "Resetting…" : "Reset password"}
      </button>
    </form>
  );
}
