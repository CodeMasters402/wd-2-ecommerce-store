// Store-wide settings, read from env (with safe defaults).
export const FREE_SHIPPING_THRESHOLD = Number(process.env.FREE_SHIPPING_THRESHOLD ?? 75);
export const SHIPPING_FLAT_RATE = Number(process.env.SHIPPING_FLAT_RATE ?? 4.99);

export function stripeIsConfigured(): boolean {
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  // Real Stripe secret keys are sk_test_/sk_live_ followed by 24+ alphanumeric
  // characters. Placeholders such as sk_test_your_key_here must NOT count as
  // configured, or checkout tries a real Stripe call with a fake key and 500s.
  return /^sk_(test|live)_[A-Za-z0-9]{24,}$/.test(key);
}

export function googleIsConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
