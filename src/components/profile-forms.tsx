"use client";

import { useState } from "react";
import { updateProfile, changePassword } from "@/lib/actions/account";
import { useToast } from "./toast";

export function ProfileForms({ name, email, hasPassword }: { name: string; email: string; hasPassword: boolean }) {
  const toast = useToast();
  const [newName, setNewName] = useState(name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);

  async function onSaveName(e: React.FormEvent) {
    e.preventDefault();
    const res = await updateProfile(newName);
    toast(res.ok ? "Name updated" : res.error ?? "Could not update name");
  }

  async function onChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);
    const res = await changePassword(currentPassword, newPassword);
    if (!res.ok) {
      setPwError(res.error ?? "Could not change password");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    toast("Password changed");
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={onSaveName} className="space-y-3 rounded-xl border bg-white p-5">
        <h2 className="font-bold">Profile</h2>
        <div>
          <label className="text-sm font-medium">Full name</label>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} required minLength={2}
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" />
        </div>
        <div>
          <label className="text-sm font-medium">Email</label>
          <input value={email} disabled className="mt-1 w-full rounded-lg border bg-slate-50 px-3 py-2 text-sm text-slate-500" />
        </div>
        <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          Save changes
        </button>
      </form>
      {hasPassword ? (
        <form onSubmit={onChangePassword} className="space-y-3 rounded-xl border bg-white p-5">
          <h2 className="font-bold">Change password</h2>
          <div>
            <label className="text-sm font-medium">Current password</label>
            <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" />
          </div>
          <div>
            <label className="text-sm font-medium">New password</label>
            <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" />
          </div>
          {pwError && <p className="text-sm text-red-600">{pwError}</p>}
          <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Change password
          </button>
        </form>
      ) : (
        <div className="rounded-xl border bg-white p-5">
          <h2 className="font-bold">Change password</h2>
          <p className="mt-2 text-sm text-slate-500">You signed in with Google, so there is no password on this account.</p>
        </div>
      )}
    </div>
  );
}
