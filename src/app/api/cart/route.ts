import { NextResponse } from "next/server";
import { getServerCart } from "@/lib/actions/cart";

export async function GET() {
  const items = await getServerCart();
  // Flat CartLine shape — CartProvider reads line.price / line.name directly.
  return NextResponse.json(
    items.map((i) => ({
      productId: i.productId,
      quantity: i.quantity,
      name: i.product.name,
      slug: i.product.slug,
      price: Number(i.product.price),
      stock: i.product.stock,
      image: i.product.images[0] ?? null,
    }))
  );
}
