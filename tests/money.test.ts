import { describe, it, expect } from "vitest";
import { formatPrice, discountPercent, cartSubtotal, shippingFor, cartTotals, clampQty, slugify } from "@/lib/money";

describe("formatPrice", () => {
  it("formats dollars with two decimals", () => {
    expect(formatPrice(129.99)).toBe("$129.99");
    expect(formatPrice(5)).toBe("$5.00");
    expect(formatPrice(0)).toBe("$0.00");
  });
  it("accepts Decimal-like strings", () => {
    expect(formatPrice("42.5")).toBe("$42.50");
  });
});

describe("discountPercent", () => {
  it("computes the discount from a compare-at price", () => {
    expect(discountPercent(129.99, 179.99)).toBe(28);
    expect(discountPercent(50, 100)).toBe(50);
  });
  it("returns null when there is no real discount", () => {
    expect(discountPercent(50, null)).toBeNull();
    expect(discountPercent(50, undefined)).toBeNull();
    expect(discountPercent(50, 50)).toBeNull();
    expect(discountPercent(60, 50)).toBeNull();
  });
});

describe("cart totals", () => {
  it("sums line totals", () => {
    expect(cartSubtotal([{ price: 10, quantity: 2 }, { price: 5.5, quantity: 3 }])).toBeCloseTo(36.5);
    expect(cartSubtotal([])).toBe(0);
  });

  it("charges flat shipping under the free threshold", () => {
    expect(shippingFor(50, 75, 4.99)).toBe(4.99);
    expect(shippingFor(74.99, 75, 4.99)).toBe(4.99);
  });

  it("gives free shipping at or over the threshold", () => {
    expect(shippingFor(75, 75, 4.99)).toBe(0);
    expect(shippingFor(200, 75, 4.99)).toBe(0);
  });

  it("charges no shipping for an empty cart", () => {
    expect(shippingFor(0, 75, 4.99)).toBe(0);
  });

  it("computes subtotal + shipping + total together", () => {
    const t = cartTotals([{ price: 30, quantity: 2 }], 75, 4.99);
    expect(t).toEqual({ subtotal: 60, shipping: 4.99, total: 64.99 });
    const free = cartTotals([{ price: 40, quantity: 2 }], 75, 4.99);
    expect(free).toEqual({ subtotal: 80, shipping: 0, total: 80 });
  });
});

describe("clampQty", () => {
  it("caps the requested quantity at stock", () => {
    expect(clampQty(10, 3)).toBe(3);
    expect(clampQty(2, 10)).toBe(2);
  });
  it("returns 0 when out of stock", () => {
    expect(clampQty(1, 0)).toBe(0);
  });
  it("never goes below 1 when stock exists", () => {
    expect(clampQty(0, 5)).toBe(1);
    expect(clampQty(-3, 5)).toBe(1);
  });
});

describe("slugify", () => {
  it("makes URL-safe slugs", () => {
    expect(slugify("Wireless Noise-Cancelling Headphones")).toBe("wireless-noise-cancelling-headphones");
    expect(slugify("  65W GaN Fast Charger (3-Port)  ")).toBe("65w-gan-fast-charger-3-port");
    expect(slugify("Coffee & Tea Set!")).toBe("coffee-tea-set");
  });
});
