"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { upsertCategory, deleteCategory } from "@/lib/actions/admin";
import { slugify } from "@/lib/money";

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
}

export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function startEdit(c: CategoryRow) {
    setEditing(c);
    setName(c.name);
    setDescription(c.description);
    setImage(c.image);
  }

  function reset() {
    setEditing(null);
    setName("");
    setDescription("");
    setImage("");
    setError(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await upsertCategory(
      { name, slug: slugify(name), description: description || undefined, image: image || "" },
      editing?.id
    );
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "Could not save the category");
      return;
    }
    reset();
    router.refresh();
  }

  async function onDelete(c: CategoryRow) {
    if (c.productCount > 0) {
      setError(`Cannot delete “${c.name}” — ${c.productCount} product(s) still use it. Move them to another category first.`);
      return;
    }
    if (!confirm(`Delete the category “${c.name}”?`)) return;
    const res = await deleteCategory(c.id);
    if (!res.ok) setError(res.error ?? "Could not delete the category");
    else router.refresh();
  }

  return (
    <div>
      <ul className="space-y-2">
        {categories.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3">
            <div>
              <span className="font-semibold">{c.name}</span>
              <span className="ml-2 text-sm text-slate-500">/{c.slug} · {c.productCount} product{c.productCount === 1 ? "" : "s"}</span>
            </div>
            <div className="flex gap-2 text-sm">
              <button onClick={() => startEdit(c)} className="rounded-lg border px-3 py-1.5 hover:bg-slate-50">Rename</button>
              <button onClick={() => onDelete(c)} className="rounded-lg border border-red-200 px-3 py-1.5 text-red-600 hover:bg-red-50">Delete</button>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={onSubmit} className="mt-6 space-y-3 rounded-xl border bg-white p-5">
        <h3 className="font-bold">{editing ? `Rename “${editing.name}”` : "Add a category"}</h3>
        <div>
          <label className="text-sm font-medium">Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" placeholder="e.g. Kitchen" />
        </div>
        <div>
          <label className="text-sm font-medium">Description (optional)</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" />
        </div>
        <div>
          <label className="text-sm font-medium">Image URL (optional)</label>
          <input value={image} onChange={(e) => setImage(e.target.value)}
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500" placeholder="https://…" />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-2">
          <button type="submit" disabled={busy} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300">
            {busy ? "Saving…" : editing ? "Save changes" : "Add category"}
          </button>
          {editing && (
            <button type="button" onClick={reset} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
          )}
        </div>
      </form>
    </div>
  );
}
