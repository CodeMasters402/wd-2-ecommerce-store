import Stripe from "stripe";
import { stripeIsConfigured } from "./store";

/** Returns a Stripe client, or null when no test/live key is configured. */
export function getStripe(): Stripe | null {
  if (!stripeIsConfigured()) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY as string);
}
