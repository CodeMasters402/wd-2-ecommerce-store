import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { fulfillOrderBySession } from "@/lib/orders";

/**
 * Stripe webhook — the ONLY place an order becomes PAID.
 * Configure in the Stripe dashboard (test mode) to point at
 * {NEXT_PUBLIC_APP_URL}/api/webhooks/stripe with event
 * checkout.session.completed enabled, then set STRIPE_WEBHOOK_SECRET.
 */
export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret || secret.startsWith("whsec_YOUR")) {
    return NextResponse.json({ error: "Stripe webhook not configured" }, { status: 500 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event;
  try {
    const rawBody = await req.text();
    event = stripe.webhooks.constructEvent(rawBody, signature, secret);
  } catch (err) {
    console.error("[webhook] signature verification failed:", (err as Error).message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as { id: string };
    const result = await fulfillOrderBySession(session.id);
    console.log("[webhook] checkout.session.completed:", session.id, result.reason);
  }

  return NextResponse.json({ received: true });
}
