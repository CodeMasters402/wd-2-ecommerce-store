"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatus } from "@/lib/actions/admin";
import type { OrderStatus } from "@prisma/client";

const STATUSES: OrderStatus[] = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"];

export function AdminOrderStatusForm({ orderId, currentStatus }: { orderId: string; currentStatus: OrderStatus }) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value as OrderStatus;
    setStatus(next);
    setBusy(true);
    setSaved(false);
    await updateOrderStatus(orderId, next);
    setBusy(false);
    setSaved(true);
    router.refresh();
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="mt-2">
      <select
        value={status}
        onChange={onChange}
        disabled={busy}
        className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      {saved && <p className="mt-2 text-sm font-medium text-green-700">Status updated — customer emailed.</p>}
    </div>
  );
}
