"use client";

import { useState } from "react";
import { saveAddress, deleteAddress, setDefaultAddress } from "@/lib/actions/account";
import { useToast } from "./toast";

export interface AddressData {
  id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

const EMPTY = { fullName: "", phone: "", street: "", city: "", postalCode: "", country: "Pakistan" };

export function AddressManager({ addresses }: { addresses: AddressData[] }) {
  const toast = useToast();
  const [editing, setEditing] = useState<AddressData | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function startAdd() {
    setForm(EMPTY);
    setAdding(true);
    setEditing(null);
  }

  function startEdit(a: AddressData) {
    setForm({ fullName: a.fullName, phone: a.phone, street: a.street, city: a.city, postalCode: a.postalCode, country: a.country });
    setEditing(a);
    setAdding(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await saveAddress(form, editing?.id);
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "Could not save the address");
      return;
    }
    toast(editing ? "Address updated" : "Address added");
    setAdding(false);
    setEditing(null);
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this address?")) return;
    await deleteAddress(id);
    toast("Address deleted");
  }

  const field = (key: keyof typeof EMPTY, label: string, span = false) => (
    <div className={span ? "sm:col-span-2" : ""}>
      <label className="text-sm font-medium">{label}</label>
      <input
        required
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500"
      />
    </div>
  );

  return (
    <div>
      {addresses.length === 0 && !adding && (
        <p className="rounded-xl border bg-white p-5 text-sm text-slate-500">No addresses yet — add one for faster checkout.</p>
      )}
      <ul className="space-y-3">
        {addresses.map((a) => (
          <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border bg-white p-4">
            <div className="text-sm">
              <p className="font-semibold">
                {a.fullName}
                {a.isDefault && <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700">Default</span>}
              </p>
              <p className="text-slate-600">{a.street}, {a.city} {a.postalCode}, {a.country}</p>
              <p className="text-slate-500">{a.phone}</p>
            </div>
            <div className="flex gap-2 text-sm">
              {!a.isDefault && (
                <button onClick={() => setDefaultAddress(a.id).then(() => toast("Default address updated"))} className="rounded-lg border px-3 py-1.5 hover:bg-slate-50">
                  Set default
                </button>
              )}
              <button onClick={() => startEdit(a)} className="rounded-lg border px-3 py-1.5 hover:bg-slate-50">Edit</button>
              <button onClick={() => onDelete(a.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-red-600 hover:bg-red-50">Delete</button>
            </div>
          </li>
        ))}
      </ul>
      {!adding && !editing && (
        <button onClick={startAdd} className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          + Add address
        </button>
      )}
      {(adding || editing) && (
        <form onSubmit={onSubmit} className="mt-4 grid gap-3 rounded-xl border bg-white p-5 sm:grid-cols-2">
          {field("fullName", "Full name")}
          {field("phone", "Phone")}
          {field("street", "Street address", true)}
          {field("city", "City")}
          {field("postalCode", "Postal code")}
          {field("country", "Country")}
          {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" disabled={busy} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300">
              {busy ? "Saving…" : editing ? "Save changes" : "Add address"}
            </button>
            <button type="button" onClick={() => { setAdding(false); setEditing(null); }} className="rounded-lg border px-4 py-2 text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
