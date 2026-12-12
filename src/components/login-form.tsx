"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/account";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await signIn("credentials", { email, password, redirect: false });
    setBusy(false);
    if (res?.error) {
      setError("Incorrect email or password. Please try again.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="mt-8 rounded-xl border bg-white p-6">
      {googleEnabled && (
        <>
          <button
            onClick={() => signIn("google", { callbackUrl })}
            className="w-full rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
          >
            Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" /> or sign in with email <span className="h-px flex-1 bg-slate-200" />
          </div>
        </>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="text-sm font-medium">Email</label>
          <input id="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" placeholder="you@example.com" />
        </div>
        <div>
          <label htmlFor="login-password" className="text-sm font-medium">Password</label>
          <input id="login-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" placeholder="••••••••" />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        <a href="/forgot-password" className="text-brand-600 hover:underline">Forgot password?</a>
      </p>
      <p className="mt-6 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
        Demo accounts (seeded): admin — admin@northmart.store / Admin123! · customer — sara.ahmed@example.com / Customer123!
      </p>
    </div>
  );
}
