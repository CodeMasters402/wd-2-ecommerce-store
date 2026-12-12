"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const list = images.length > 0 ? images : ["https://picsum.photos/seed/northmart-placeholder/800/800"];
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-xl border bg-slate-100">
        <Image
          src={list[selected]}
          alt={name}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex gap-2">
          {list.map((src, i) => (
            <button
              key={src}
              onClick={() => setSelected(i)}
              aria-label={`View image ${i + 1}`}
              className={`relative h-20 w-20 overflow-hidden rounded-lg border-2 ${i === selected ? "border-brand-600" : "border-transparent"}`}
            >
              <Image src={src} alt={`${name} thumbnail ${i + 1}`} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
