"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { upsertProduct } from "@/lib/actions/admin";
import { slugify } from "@/lib/money";

export interface ProductFormData {
  id?: string;
  name: string;
  slug: string;
  description: string;
  specifications: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  categoryId: string;
  images: string[];
  isActive: boolean;
}

export interface CategoryOption {
  id: string;
  name: string;
}

export function AdminProductForm({ product, categories }: { product?: ProductFormData; categories: CategoryOption[] }) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!product);
  const [description, setDescription] = useState(product?.description ?? "");
  const [specifications, setSpecifications] = useState(product?.specifications ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [compareAt, setCompareAt] = useState(product?.compareAtPrice != null ? String(product.compareAtPrice) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "0");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [newImage, setNewImage] = useState("");
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function onNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  function moveImage(index: number, dir: -1 | 1) {
    const next = [...images];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setImages(next);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await upsertProduct(
      {
        name,
        slug,
        description,
        specifications: specifications || undefined,
        price: Number(price),
        compareAtPrice: compareAt ? Number(compareAt) : null,
        stock: Number(stock),
        categoryId,
        images,
        isActive,
      },
      product?.id
    );
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "Could not save the product");
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  const inputCls = "mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500";

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border bg-white p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium">Name</label>
          <input required value={name} onChange={(e) => onNameChange(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium">Slug (auto-generated from name)</label>
          <input
            required
            value={slug}
            onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }}
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">Description</label>
        <textarea required minLength={10} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className="text-sm font-medium">Specifications (separate items with | )</label>
        <input
          value={specifications}
          onChange={(e) => setSpecifications(e.target.value)}
          placeholder="Driver: 40mm | Battery: 40h | Bluetooth: 5.3"
          className={inputCls}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="text-sm font-medium">Price (USD)</label>
          <input required type="number" min={0.01} step={0.01} value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium">Compare-at price</label>
          <input type="number" min={0.01} step={0.01} value={compareAt} onChange={(e) => setCompareAt(e.target.value)} placeholder="Optional" className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium">Stock</label>
          <input required type="number" min={0} step={1} value={stock} onChange={(e) => setStock(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium">Category</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputCls}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">Images (URLs — drag to reorder with the arrows)</label>
        <ul className="mt-2 space-y-2">
          {images.map((src, i) => (
            <li key={src} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
              <span className="min-w-0 flex-1 truncate">{src}</span>
              <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} className="rounded border px-2 py-0.5 disabled:text-slate-300" aria-label="Move image up">↑</button>
              <button type="button" onClick={() => moveImage(i, 1)} disabled={i === images.length - 1} className="rounded border px-2 py-0.5 disabled:text-slate-300" aria-label="Move image down">↓</button>
              <button type="button" onClick={() => setImages(images.filter((_, j) => j !== i))} className="rounded border border-red-200 px-2 py-0.5 text-red-600" aria-label="Remove image">✕</button>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex gap-2">
          <input
            value={newImage}
            onChange={(e) => setNewImage(e.target.value)}
            placeholder="https://… image URL"
            className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
          <button
            type="button"
            onClick={() => {
              const url = newImage.trim();
              if (!url) return;
              try {
                new URL(url);
              } catch {
                setError("That image URL is not valid");
                return;
              }
              if (images.length >= 8) {
                setError("At most 8 images per product");
                return;
              }
              setImages([...images, url]);
              setNewImage("");
            }}
            className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-slate-50"
          >
            Add image
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Real image uploads need a Cloudinary or UploadThing account — until then, paste image URLs here.
        </p>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 accent-brand-600" />
        Active (visible in the shop)
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300">
          {busy ? "Saving…" : product ? "Save changes" : "Create product"}
        </button>
        <button type="button" onClick={() => router.push("/admin/products")} className="rounded-lg border px-5 py-2.5 text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}
