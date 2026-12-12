"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { cartTotals } from "@/lib/money";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT_RATE } from "@/lib/store";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

/**
 * Create a PENDING order from the user's cart and a Stripe Checkout Session.
 * Stock is re-checked before payment. Returns the Stripe URL to redirect to.
 * Returns { ok:false, error:"stripe-not-configured" } when no Stripe test keys
 * are set — the order is NOT created in that case.
 */
export async function createCheckoutSession(addressId: string) {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "not-logged-in" };
  const userId = session.user.id;

  const stripe = getStripe();
  if (!stripe) return { ok: false, error: "stripe-not-configured" };

  const address = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!address) return { ok: false, error: "address-not-found" };

  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
  });
  if (cartItems.length === 0) return { ok: false, error: "cart-empty" };

  // Stock re-check before payment (brief requirement).
  for (const item of cartItems) {
    if (!item.product.isActive) return { ok: false, error: "product-unavailable", product: item.product.name };
    if (item.quantity > item.product.stock)
      return { ok: false, error: "insufficient-stock", product: item.product.name, stock: item.product.stock };
  }

  const lines = cartItems.map((i) => ({ price: Number(i.product.price), quantity: i.quantity }));
  const totals = cartTotals(lines, FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT_RATE);
  const orderNumber = `NM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId,
      status: "PENDING",
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      total: totals.total,
      addressId: address.id,
      shippingName: address.fullName,
      shippingPhone: address.phone,
      shippingStreet: address.street,
      shippingCity: address.city,
      shippingPostal: address.postalCode,
      shippingCountry: address.country,
      items: {
        create: cartItems.map((i) => ({
          productId: i.productId,
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity,
          image: i.product.images[0] ?? null,
        })),
      },
    },
  });

  // If the Stripe call fails (bad key, no network, proxy), remove the
  // just-created PENDING order so a failed checkout leaves no ghost order.
  let checkoutSession;
  try {
    checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: order.id,
      customer_email: session.user.email ?? undefined,
      line_items: cartItems.map((i) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: i.product.name,
            images: i.product.images.slice(0, 1),
          },
          unit_amount: Math.round(Number(i.product.price) * 100),
        },
        quantity: i.quantity,
      })),
      ...(totals.shipping > 0
        ? {
            shipping_options: [
              {
                shipping_rate_data: {
                  type: "fixed_amount",
                  fixed_amount: { amount: Math.round(totals.shipping * 100), currency: "usd" },
                  display_name: "Standard shipping",
                },
              },
            ],
          }
        : {}),
      metadata: { orderId: order.id, orderNumber },
      success_url: `${APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${APP_URL}/checkout?cancelled=1`,
    });
  } catch {
    await prisma.order.delete({ where: { id: order.id } }).catch(() => null);
    return { ok: false, error: "stripe-error" };
  }

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: checkoutSession.id },
  });

  return { ok: true, url: checkoutSession.url, orderNumber };
}
