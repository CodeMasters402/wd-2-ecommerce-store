# NorthMart — Full-Stack E-commerce Store (WD-2)

A complete online shop where customers browse, add to cart, pay with a test card and track
orders, and an admin manages products, categories, orders and customers. Built with
Next.js 15 (App Router), TypeScript, Tailwind CSS, Prisma, PostgreSQL, Auth.js and Stripe
in test mode.

> **Portfolio project WD-2** — one of 15 portfolio projects (Data Analyst / Data Engineer /
> Web Developer). This is the most common type of client work: a full-stack store.

## Demo accounts (seeded)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@northmart.store` | `Admin123!` |
| Customer | `sara.ahmed@example.com` | `Customer123!` |
| Customer | `bilal.razzaq@example.com` | `Customer123!` |

## Business problem

Small retailers need a store that does the whole job — catalogue, cart, secure payment,
order tracking and an admin panel — without paying for a SaaS platform or hiring a team.
NorthMart is that store: a single codebase a freelancer can hand over, with role-based
access, stock safety and email notifications built in.

## Features

**Customers**
- Home page: sale banner, category tiles, new arrivals, best sellers, newsletter signup
- Shop with filters (category, price range, in-stock, rating), sort, search and pagination —
  filters live in the URL so links can be shared; filters open in a drawer on mobile
- Product detail: image gallery, discount badge, “Only X left” stock warning, quantity
  capped at stock, description/specification tabs, reviews (only from verified buyers),
  “You may also like”
- Guest cart (saved in the browser) that merges into the account cart on login
- Cart page with quantity controls, free shipping over $75, order summary
- Checkout: shipping addresses (add / set default), order summary, Stripe Checkout
- Order success page, order history with status timeline (Paid → Shipped → Delivered)
- Account: profile, change password, addresses, orders, wishlist
- Login / register with validation, forgot + reset password, Google sign-in (when configured)

**Admin** (role `ADMIN` only — everyone else is redirected)
- Dashboard: revenue today / this month, orders, customers, low-stock list, 30-day sales
  line chart, latest 5 orders
- Products: searchable/filterable table, add / edit / delete (delete asks first), image
  URLs with drag-to-reorder, auto-generated slugs, validation
- Categories: add / rename / delete (blocked while products use it)
- Orders: filter by status, order detail, change status — the customer gets an email
- Customers: order count and total spent per customer

**Payments & safety**
- Stripe Checkout in **test mode only** — test card `4242 4242 4242 4242`
- A Stripe webhook marks orders PAID, decrements stock and empties the cart; an order is
  **never** marked paid from the browser alone
- Checkout re-checks stock before payment; quantities can never exceed stock
- Passwords hashed with bcrypt; admin routes checked on the server; all forms validated
  with Zod on the server; secrets only in `.env`

## Architecture

```
Browser ── Next.js 15 App Router (React Server Components + Server Actions)
   │         ├─ app/(shop)      Home, products, cart, checkout, account
   │         ├─ app/(auth)      login, register, forgot/reset password
   │         ├─ app/admin       dashboard, products, categories, orders, customers
   │         ├─ app/api/webhooks/stripe   Stripe webhook (order fulfilment)
   │         ├─ components/     ProductCard, CartProvider, SiteHeader, …
   │         └─ lib/            prisma, auth (Auth.js), stripe, email, validation
   │
   ├── PostgreSQL (Prisma ORM) — User, Address, Category, Product, CartItem,
   │                              Order, OrderItem, Review, WishlistItem
   ├── Auth.js v5 — credentials + Google, JWT sessions, role in session
   ├── Stripe — Checkout Sessions + webhook (test mode)
   └── Resend — order + status emails (optional; logs to console without a key)
```

## Tech stack

Next.js 15.5 · TypeScript · Tailwind CSS 4 · Prisma 6 · PostgreSQL 16 · Auth.js 5
(next-auth beta) · Stripe (test mode) · Zod · bcryptjs · Recharts · Vitest

## Setup

```bash
git clone <repo>
cd wd-2-ecommerce-store
cp .env.example .env        # fill in your own values (see below)
npm install
npx prisma migrate dev      # or: npm run db:push
npm run db:seed             # 1 admin, 2 customers, 6 categories, 30 products
npm run dev                 # http://localhost:3000
```

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string. Local dev: `postgresql://wd2_user:wd2_dev_password@localhost:5432/wd2_store`. For hosting, use Neon or Supabase. |
| `AUTH_SECRET` | yes | Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` / `NEXT_PUBLIC_APP_URL` | yes | `http://localhost:3000` locally |
| `STRIPE_SECRET_KEY` / `STRIPE_PUBLISHABLE_KEY` | for payments | **Test keys only**, from https://dashboard.stripe.com/test/apikeys. Without them, checkout shows a clear “Stripe test keys are not configured” message and no order is created. |
| `STRIPE_WEBHOOK_SECRET` | for payments | From the Stripe webhook endpoint (`checkout.session.completed`), pointed at `{APP_URL}/api/webhooks/stripe` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | optional | Google sign-in; the button is hidden when these are empty |
| `RESEND_API_KEY` / `RESEND_FROM` | optional | Order + status emails; without a key, emails are logged to the server console |
| `FREE_SHIPPING_THRESHOLD` / `SHIPPING_FLAT_RATE` | optional | Defaults: `75` / `4.99` |
| `CONTACT_EMAIL` | optional | Where contact-form messages go (default `admin@northmart.store`) |

### Stripe test flow

1. Register / sign in as a customer.
2. Add products to the cart, go to checkout, pick an address.
3. Click **Pay** — you are redirected to Stripe Checkout (test mode).
4. Pay with `4242 4242 4242 4242`, any future expiry, any CVC.
5. The webhook marks the order PAID, decrements stock and empties the cart; you land on
   the thank-you page and get a confirmation email (logged to console without Resend).

> The webhook must be configured in the Stripe dashboard for step 5 to happen
> automatically. Without it, orders stay PENDING — by design, the browser can never mark
> an order paid.

## Tests

```bash
npm test          # Vitest unit tests: cart totals, shipping rules, slugs, validation
```

## Screenshots

_TODO: add screenshots of Home, Shop, Product detail, Cart, Checkout, Admin dashboard
after the first visual pass._

## Key results

- 30 products across 6 categories, 2 seeded historical orders, 6 reviews
- Full purchase flow: register → browse → cart → Stripe test checkout → order tracking
- Stock safety verified: quantities capped at stock on add-to-cart and re-checked at checkout;
  stock decrements only via the webhook fulfilment path
- Admin-only routes enforced in middleware **and** on every admin server action
- 0 hard-coded secrets; `.env.example` documents every variable

## What I would improve next

- Real image uploads via Cloudinary / UploadThing (admin currently pastes image URLs)
- Stripe webhooks on the live URL + a “pay by cash on delivery” option for Pakistan
- Product variants (size / colour) with per-variant stock
- Discount codes and a proper newsletter list (currently a demo signup box)
- Playwright end-to-end test: register → add to cart → pay → see order
- Lighthouse pass (target 90+ in all four scores) and a Vercel deployment

## Project notes

- Store name is **NorthMart** (fictional). Prices are in USD. Product photos are
  deterministic placeholder images from picsum.photos (seeded URLs) — swap in real
  product photography or a Cloudinary account for production.
- Local development database is PostgreSQL 16 on the dev VM (`wd2_store`); the hosted
  Neon/Supabase connection goes in `.env` only and is never committed.
