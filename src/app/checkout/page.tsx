import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cartTotals } from "@/lib/money";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT_RATE } from "@/lib/store";
import { CheckoutForm } from "@/components/checkout-form";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const session = await requireUser();
  const sp = await searchParams;
  const userId = session.user.id;

  const [cartItems, addresses] = await Promise.all([
    prisma.cartItem.findMany({ where: { userId }, include: { product: true }, orderBy: { createdAt: "asc" } }),
    prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] }),
  ]);
  if (cartItems.length === 0) redirect("/cart");

  const lines = cartItems.map((i) => ({
    productId: i.productId,
    name: i.product.name,
    slug: i.product.slug,
    price: Number(i.product.price),
    quantity: i.quantity,
    image: i.product.images[0] ?? null,
  }));
  const totals = cartTotals(lines, FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT_RATE);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">Checkout</h1>
      {sp.cancelled && (
        <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Your payment was cancelled — your cart is still here, nothing was charged.
        </p>
      )}
      <div className="mt-6">
        <CheckoutForm
          addresses={addresses}
          lines={lines}
          subtotal={totals.subtotal}
          shipping={totals.shipping}
          total={totals.total}
        />
      </div>
    </div>
  );
}
