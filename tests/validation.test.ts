import { describe, it, expect } from "vitest";
import { registerSchema, productSchema, addressSchema, reviewSchema } from "@/lib/validation";

describe("registerSchema", () => {
  it("accepts a valid registration", () => {
    expect(registerSchema.safeParse({ name: "Sara Ahmed", email: "sara@example.com", password: "Customer123!" }).success).toBe(true);
  });
  it("rejects a bad email and a short password", () => {
    expect(registerSchema.safeParse({ name: "Sara", email: "not-an-email", password: "Customer123!" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "Sara", email: "sara@example.com", password: "short" }).success).toBe(false);
  });
});

describe("productSchema", () => {
  const valid = {
    name: "Test Product",
    slug: "test-product",
    description: "A product description that is long enough.",
    price: 19.99,
    stock: 10,
    categoryId: "cat_123",
    images: ["https://example.com/img.jpg"],
    isActive: true,
  };
  it("accepts a valid product", () => {
    expect(productSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects a bad slug, a negative price and a bad image URL", () => {
    expect(productSchema.safeParse({ ...valid, slug: "Bad Slug!" }).success).toBe(false);
    expect(productSchema.safeParse({ ...valid, price: -5 }).success).toBe(false);
    expect(productSchema.safeParse({ ...valid, images: ["not-a-url"] }).success).toBe(false);
  });
  it("rejects more than 8 images", () => {
    expect(productSchema.safeParse({ ...valid, images: Array(9).fill("https://example.com/i.jpg") }).success).toBe(false);
  });
});

describe("addressSchema", () => {
  it("accepts a complete address", () => {
    expect(
      addressSchema.safeParse({
        fullName: "Sara Ahmed",
        phone: "+92 300 1234567",
        street: "12-B Gulberg III",
        city: "Lahore",
        postalCode: "54660",
        country: "Pakistan",
      }).success
    ).toBe(true);
  });
  it("rejects a missing city", () => {
    expect(
      addressSchema.safeParse({
        fullName: "Sara Ahmed",
        phone: "+92 300 1234567",
        street: "12-B Gulberg III",
        city: "",
        postalCode: "54660",
        country: "Pakistan",
      }).success
    ).toBe(false);
  });
});

describe("reviewSchema", () => {
  it("accepts ratings 1–5", () => {
    expect(reviewSchema.safeParse({ rating: 5, comment: "Loved it, great quality." }).success).toBe(true);
  });
  it("rejects ratings outside 1–5 and very short comments", () => {
    expect(reviewSchema.safeParse({ rating: 6, comment: "Great product!" }).success).toBe(false);
    expect(reviewSchema.safeParse({ rating: 0, comment: "Great product!" }).success).toBe(false);
    expect(reviewSchema.safeParse({ rating: 4, comment: "ok" }).success).toBe(false);
  });
});
