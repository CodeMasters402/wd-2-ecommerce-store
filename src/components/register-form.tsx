"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { register } from "@/lib/actions/auth-actions";

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await register({ name, email, password });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "Could not create your account");
      return;
    }
    const login = await signIn("credentials", { email, password, redirect: false });
    if (login?.error) {
      router.push("/login");
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-xl border bg-white p-6">
      <div>
        <label htmlFor="reg-name" className="text-sm font-medium">Full name</label>
        <input id="reg-name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" placeholder="Sara Ahmed" />
      </div>
      <div>
        <label htmlFor="reg-email" className="text-sm font-medium">Email</label>
        <input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" placeholder="you@example.com" />
      </div>
      <div>
        <label htmlFor="reg-password" className="text-sm font-medium">Password</label>
        <input id="reg-password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" placeholder="At least 8 characters" />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300">
        {busy ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
