"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { addToCart, updateCartQty, removeFromCart, mergeGuestCart } from "@/lib/actions/cart";

export interface CartLine {
  productId: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  image: string | null;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (product: { id: string; name: string; slug: string; price: number; stock: number; image: string | null }, qty?: number) => Promise<{ ok: boolean; error?: string }>;
  updateQty: (productId: string, qty: number) => Promise<void>;
  remove: (productId: string) => Promise<void>;
  loaded: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);
const GUEST_KEY = "northmart-cart";

function loadGuest(): CartLine[] {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as CartLine[];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const mergedRef = useRef(false);

  // Load the right cart: server cart when signed in, localStorage when guest.
  useEffect(() => {
    if (status === "loading") return;
    if (status === "authenticated") {
      if (!mergedRef.current) {
        mergedRef.current = true;
        const guest = loadGuest();
        (async () => {
          if (guest.length > 0) {
            await mergeGuestCart(guest.map((g) => ({ productId: g.productId, quantity: g.quantity })));
            localStorage.removeItem(GUEST_KEY);
          }
          const res = await fetch("/api/cart");
          setLines(await res.json());
          setLoaded(true);
        })();
      } else {
        fetch("/api/cart")
          .then((r) => r.json())
          .then((data) => { setLines(data); setLoaded(true); });
      }
    } else {
      setLines(loadGuest());
      setLoaded(true);
    }
  }, [status]);

  const persistGuest = useCallback((next: CartLine[]) => {
    setLines(next);
    localStorage.setItem(GUEST_KEY, JSON.stringify(next));
  }, []);

  const refreshServer = useCallback(async () => {
    const res = await fetch("/api/cart");
    setLines(await res.json());
  }, []);

  const add = useCallback(
    async (product: { id: string; name: string; slug: string; price: number; stock: number; image: string | null }, qty = 1) => {
      if (status === "authenticated") {
        const res = await addToCart(product.id, qty);
        if (!res.ok) return { ok: false, error: res.error };
        await refreshServer();
        return { ok: true };
      }
      const existing = lines.find((l) => l.productId === product.id);
      const newQty = Math.min((existing?.quantity ?? 0) + qty, Math.max(product.stock, 0));
      if (newQty <= 0) return { ok: false, error: "out-of-stock" };
      const next = existing
        ? lines.map((l) => (l.productId === product.id ? { ...l, quantity: newQty } : l))
        : [...lines, { productId: product.id, name: product.name, slug: product.slug, price: product.price, stock: product.stock, image: product.image, quantity: newQty }];
      persistGuest(next);
      return { ok: true };
    },
    [status, lines, persistGuest, refreshServer]
  );

  const updateQty = useCallback(
    async (productId: string, qty: number) => {
      if (status === "authenticated") {
        await updateCartQty(productId, qty);
        await refreshServer();
        return;
      }
      if (qty <= 0) {
        persistGuest(lines.filter((l) => l.productId !== productId));
        return;
      }
      persistGuest(lines.map((l) => (l.productId === productId ? { ...l, quantity: Math.min(qty, l.stock) } : l)));
    },
    [status, lines, persistGuest, refreshServer]
  );

  const remove = useCallback(
    async (productId: string) => {
      if (status === "authenticated") {
        await removeFromCart(productId);
        await refreshServer();
        return;
      }
      persistGuest(lines.filter((l) => l.productId !== productId));
    },
    [status, lines, persistGuest, refreshServer]
  );

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((s, l) => s + l.quantity, 0);
    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    return { lines, count, subtotal, add, updateQty, remove, loaded };
  }, [lines, add, updateQty, remove, loaded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
