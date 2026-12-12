// Pure money / cart maths — unit-tested in tests/.

export function formatPrice(value: number | string): string {
  const n = typeof value === "string" ? Number(value) : value;
  return `$${n.toFixed(2)}`;
}

export function discountPercent(price: number, compareAt: number | null | undefined): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export interface CartLine {
  price: number;
  quantity: number;
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
}

export function shippingFor(subtotal: number, freeThreshold: number, flatRate: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= freeThreshold ? 0 : flatRate;
}

export function cartTotals(lines: CartLine[], freeThreshold: number, flatRate: number) {
  const subtotal = cartSubtotal(lines);
  const shipping = shippingFor(subtotal, freeThreshold, flatRate);
  return { subtotal, shipping, total: subtotal + shipping };
}

/** Cap a requested quantity at available stock (0 if out of stock). */
export function clampQty(requested: number, stock: number): number {
  if (stock <= 0) return 0;
  return Math.max(1, Math.min(requested, stock));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function orderNumberFromId(id: string): string {
  return `NM-${id.slice(-6).toUpperCase()}`;
}
