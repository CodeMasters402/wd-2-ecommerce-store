"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteProduct } from "@/lib/actions/admin";

export function AdminProductRowActions({ productId, productName }: { productId: string; productName: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    setBusy(true);
    await deleteProduct(productId);
    setBusy(false);
    router.refresh();
  }

  if (confirming) {
    return (
      <span className="flex items-center gap-2">
        <span className="text-xs text-slate-500">Delete {productName}?</span>
        <button onClick={onDelete} disabled={busy} className="rounded bg-red-600 px-2 py-1 text-xs font-semibold text-white disabled:bg-slate-300">
          Yes, delete
        </button>
        <button onClick={() => setConfirming(false)} className="rounded border px-2 py-1 text-xs">Cancel</button>
      </span>
    );
  }

  return (
    <span className="flex gap-2">
      <Link href={`/admin/products/${productId}`} className="rounded-lg border px-3 py-1.5 hover:bg-slate-50">Edit</Link>
      <button onClick={() => setConfirming(true)} className="rounded-lg border border-red-200 px-3 py-1.5 text-red-600 hover:bg-red-50">
        Delete
      </button>
    </span>
  );
}
