"use client";

import { useState } from "react";

export function ProductTabs({ description, specifications }: { description: string; specifications: string | null }) {
  const [tab, setTab] = useState<"description" | "specs">("description");
  return (
    <div className="mt-10">
      <div className="flex gap-1 border-b">
        <button
          onClick={() => setTab("description")}
          className={`px-4 py-2 text-sm font-semibold ${tab === "description" ? "border-b-2 border-brand-600 text-brand-700" : "text-slate-500"}`}
        >
          Description
        </button>
        <button
          onClick={() => setTab("specs")}
          className={`px-4 py-2 text-sm font-semibold ${tab === "specs" ? "border-b-2 border-brand-600 text-brand-700" : "text-slate-500"}`}
        >
          Specifications
        </button>
      </div>
      <div className="py-4 text-sm leading-relaxed text-slate-700">
        {tab === "description" ? (
          <p className="whitespace-pre-line">{description}</p>
        ) : specifications ? (
          <ul className="list-inside list-disc space-y-1">
            {specifications.split("|").map((s) => (
              <li key={s.trim()}>{s.trim()}</li>
            ))}
          </ul>
        ) : (
          <p className="text-slate-500">No specifications listed for this product.</p>
        )}
      </div>
    </div>
  );
}
