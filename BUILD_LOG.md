# WD-2 — Build Log (NorthMart full-stack e-commerce store)

Local-only build. **No GitHub repo created, nothing pushed** (Farhan's order, 2026-12-05).
Local git commits only. Dev DB: PostgreSQL 16, database `wd2_store` (user `wd2_user`).

## Steps

### 1. Brief + setup — 2026-12-05 ~13:35 PKT
- Read the WD-2 brief (PDF pages 29–31): Next.js 15, TypeScript, Tailwind, Prisma,
  PostgreSQL (Neon/Supabase hosted), Auth.js, Stripe test mode, Cloudinary/UploadThing,
  Zod, Recharts, Vitest + Playwright; tables User/Address/Category/Product/CartItem/
  Order/OrderItem/Review/WishlistItem; 12 customer pages + 6 admin pages; guest cart
  merge; webhook-only PAID; stock safety; Resend emails.
- Read `~/workspace/portfolio-projects/PLAN.md` method.
- Started PostgreSQL 16 (`postgresql@16-main` was inactive); created DB `wd2_store`
  + user `wd2_user`.
- Checked local credentials: **no Stripe / Cloudinary / UploadThing / Google keys
  available locally** — only a Resend key exists (in wd-1's `.env.local`, not reused).
  All of these are env placeholders in `.env` / `.env.example`.
- Playwright browsers cached (chromium-1255) — available for screenshots later.
- Commit: `bd5a72a` — scaffold (Next.js 15 + TS + Tailwind 4, Prisma schema, seed
  data, .env.example).

### 2. Scaffold (manual — create-next-app hung)
- `npx create-next-app@15` stalled ~9 min (likely an interactive Turbopack prompt with
  no TTY); killed it and scaffolded by hand: package.json (pinned), tsconfig,
  next.config.ts (picsum/Unsplash/Cloudinary remote images), postcss (Tailwind 4),
  eslint config, globals.css, layout + placeholder home.
- Note: npm warned `next@15.5.4` has a security vulnerability (CVE-2025-66478) — plan
  to bump Next.js to the latest patched 15.x after install finishes.

### 3. Database schema + seed
- `prisma/schema.prisma`: all 10 tables from the brief + Auth.js Account/Session/
  VerificationToken + PasswordResetToken. Order snapshots name+price at purchase time.
- `prisma/seed.ts` + `prisma/seed-data.ts`: 1 admin (admin@northmart.store /
  Admin123!), 2 customers (Customer123!), 6 categories, 30 products (picsum seeded
  images, 2 per product), 6 reviews, 2 historical orders (NM-10001 delivered,
  NM-10002 paid) so the admin dashboard has data.

### 4. Core libraries
- `lib/prisma.ts` (singleton), `lib/money.ts` (prices, cart totals, shipping rules,
  slugify — unit-tested), `lib/store.ts` (env-driven settings + Stripe/Google
  configured checks), `lib/validation.ts` (Zod schemas), `lib/auth.ts` (Auth.js v5:
  Prisma adapter, Credentials + optional Google, role in JWT/session,
  requireUser/requireAdmin), `lib/stripe.ts` (null-safe client), `lib/email.ts`
  (Resend via fetch, console fallback), `lib/orders.ts` (webhook-only fulfilment:
  PAID + stock decrement + cart clear + confirmation email, idempotent),
  `middleware.ts` (protects /admin, /checkout, /account).
- `lib/products.ts` (card data, new arrivals, best sellers), `lib/actions/*`:
  cart (add/update/remove/merge guest cart), checkout (Stripe session, stock
  re-check), account (profile, password, addresses), reviews (buyers only),
  wishlist, admin (products/categories/orders), auth-actions (register, password
  reset), contact (Resend or log).

### 5. Storefront pages
- Home (hero, category tiles, new arrivals, best sellers, newsletter), Shop
  (filters in URL, sort, search, pagination 12/page, mobile filter drawer),
  Category page, Product detail (gallery, qty capped at stock, discount badge,
  low-stock warning, tabs, reviews + verified-buyer review form, related products),
  Cart (guest localStorage + server cart, merge on login), Checkout (address
  select/add, summary, Stripe redirect, clear not-configured message), Success
  page, Login/Register/Forgot/Reset, Account (profile/addresses/orders/wishlist
  tabs), Order detail (status timeline), About, Contact, Shipping & Returns,
  Privacy, 404.

### 6. Admin area
- Dashboard (revenue today/month, orders, customers, low stock, 30-day Recharts
  line chart, latest 5 orders), Products table (search/filter/pagination,
  edit/delete with confirm), Product form (auto slug, image URLs with reorder,
  validation), Categories (add/rename/delete blocked when in use), Orders
  (status filter, detail, status change emails customer), Customers (orders +
  total spent).

### 7. Tests
- Vitest: `tests/money.test.ts` (prices, discounts, cart totals, shipping rules,
  qty clamping, slugs), `tests/validation.test.ts` (register/product/address/
  review schemas). Run: `npm test`.

### 8. Install issues (open)
- `npm install` took 20+ min (registry very slow, 16–40s per tarball) and is stuck
  on the `@prisma/engines` postinstall (downloading query-engine binaries) with a
  pending runtime confirmation. `next`, `prisma`, `tsx`, `vitest` binaries are
  present in node_modules, but `package-lock.json` is not written yet.
- **Still to do after install finishes:** `npm install @auth/prisma-adapter@2.10.0`
  (needed by `lib/auth.ts` — not in package.json yet), bump Next.js past
  CVE-2025-66478, `prisma generate`, `prisma db push`, `npm run db:seed`,
  `npm test`, `npm run build`, start dev server, screenshot + verify every page
  by eye (Playwright), fix issues, final commit.

### 9. Status at handoff — 2026-12-05 (install resolved, engine download blocked)
- Killed the stuck install and re-ran with `--ignore-scripts`: completed in 2 min
  from the warm cache; `package-lock.json` written.
- `@auth/prisma-adapter@2.10.0` installed; Next.js bumped to **15.5.29** (latest
  15.x — fixes CVE-2025-66478). Pins restored to exact versions. Commit: `08cbe78`.
- **BLOCKED — approval timed out:** `npx prisma generate` needs to download the
  Prisma query-engine binary from `binaries.prisma.sh`. The runtime approval for
  that download was not answered in time, so it did not run (the download also
  failed with a TLS socket disconnect). **Do not retry it until approval is given.**
  Until the engine binary is present, `prisma generate`, `prisma db push`,
  `db:seed`, `npm test`, `npm run build` and the dev server cannot run.
- **Still to do once the engine download is approved:** `npx prisma generate` →
  `npm run db:push` (creates tables in local `wd2_store`) → `npm run db:seed` →
  `npm test` → `npm run build` → start dev server (`npm run dev`, port 3000) →
  screenshot + verify every page by eye (Playwright, chromium cached) → fix
  issues → final commit. Then the Stripe test checkout needs Farhan's test keys
  to be exercised end-to-end (see README).

### 10. Verification chain — 2026-12-05 (PostgreSQL back, DB recreated empty)
- `npm run db:push` — OK, schema in sync (10 tables + Auth.js models).
- **Fix — Prisma client version mismatch:** seed failed with `Cannot find module
  '@prisma/client/runtime/library.js'`. Cause: `package.json` never listed
  `@prisma/client` directly; it came in transitively via `@auth/prisma-adapter`
  (>=2.26.0||>=3||>=4||>=5||>=6), so npm resolved **7.10.1**, while the Prisma
  CLI is 6.14.0 and generates a 6.x client that needs `runtime/library.js`
  (removed in v7). Fixed with `npm install --save-exact @prisma/client@6.14.0`
  (npm registry works; only the Node engine downloader is proxy-blocked).
- `npm run db:seed` — OK: admin admin@northmart.store, customers
  sara.ahmed@example.com + bilal.razzaq@example.com, 6 categories, 30 products,
  6 reviews, 2 orders (NM-10001 DELIVERED $173.97, NM-10002 PAID $24.98).
- `npm test` — **22/22 passed** (money 13, validation 9).
- `npm run build` — OK, 28 routes, 25 static pages. Fixes needed to get there:
  1. `src/app/products/page.tsx`: duplicate identifier `ShopFilters` (type from
     shop-grid vs component from shop-filters) — aliased the type import to
     `ShopFilterValues`.
  2. `eslint.config.mjs`: the scaffold's `eslint-config-next/core-web-vitals`
     imports fail under ESM (legacy CJS object, not a flat-config array).
     Rewrote the config to use `@next/eslint-plugin-next` flatConfig directly
     (`flatConfig.coreWebVitals`) + `typescript-eslint` recommended (installed
     as a devDependency; the nested `@typescript-eslint/*` under
     eslint-config-next was not resolvable from the project root).
  3. `src/components/shop-filters.tsx`: `<a href="/products">` → `<Link>` (lint
     error @next/next/no-html-link-for-pages).
  4. `src/components/admin-sales-chart.tsx`: Recharts Tooltip formatter typed
     `number | undefined` but Recharts passes `ValueType` (incl. string) —
     dropped the annotations and coerce with `Number(value ?? 0)`.
  5. `src/components/shop-grid.tsx`: `Parameters<typeof findMany>[0]["where"]`
     fails (first arg is optional) — typed as `Prisma.ProductWhereInput`.
  6. **`SortSelect` runtime crash (found by screenshot pass):**
     `current.get is not a function` on /products (and poisoned later dev
     navigations). Cause: a `URLSearchParams` built in the server component was
     passed as a prop to the client component — RSC serialisation turns it
     into a plain object. Fix: pass a plain `sort: string` prop instead.
- **Screenshot verification (Playwright, chromium cached, 1440x900, full-page):
  all 28 routes verified by eye, zero console/page errors on the final pass.**
  Home, shop (filters/sort/pagination, search "charger" → 2 results), product
  detail, category, cart (empty + with item, totals $34.99 + $4.99 = $39.98),
  login/register/forgot/reset (reset correctly shows missing-token error),
  about/contact/privacy/shipping-returns, checkout (guest → redirected to
  login, as designed), account + order NM-10001 (status tracker, totals),
  admin dashboard (KPIs + Recharts 30-day sales chart), products table (30),
  add/edit product forms, orders + order detail (status dropdown), categories
  (6), customers (2). Screenshots in `verify-shots/` (gitignored).
  Production build also verified serving on port 3001 (`next start`, 200).
  The floating "N" circle in dev screenshots is the Next.js dev-mode
  indicator only — absent in the production screenshot.
- **Stripe checkout — real bug found and fixed:** the .env placeholder
  `STRIPE_SECRET_KEY` starts with `sk_test_`, so `stripeIsConfigured()` (old
  prefix-only check) returned true, the "not configured" path never fired,
  the code created a PENDING order then called Stripe's API, which the VM
  proxy blocks (TLS wrong-version) → server action threw → 500, and the Pay
  button stuck on "Starting secure checkout…" forever (no try/finally), plus
  an orphaned PENDING order (NM-FWJIEY) left in the DB. Fixes:
  1. `src/lib/store.ts`: `stripeIsConfigured()` now requires the real key
     shape `/^sk_(test|live)_[A-Za-z0-9]{24,}$/` — placeholders rejected.
  2. `src/components/checkout-form.tsx`: `onPay` wrapped in try/finally so the
     button always un-busy and a generic error shows on throw.
  3. `src/lib/actions/checkout.ts`: if the Stripe session call throws, the
     just-created PENDING order is deleted and a clean `stripe-error` is
     returned instead of a 500.
  Re-tested: Pay now shows the red "Stripe test keys are not configured…"
  message, button returns to normal, no stray order created. NOTE: even with
  a real key, Stripe API calls from this VM would fail through the proxy
  (TLS interception) — the end-to-end test payment needs Farhan's keys AND
  an environment without this proxy (his PC / deployed host).
- Test pollution cleaned: stray order NM-FWJIEY, the test address and the test
  cart items deleted. DB back to exact seed state (2 orders, 0 addresses,
  0 cart items, 30 products, 6 categories, 6 reviews).
- Known cosmetic notes (not bugs): seed product/category images are random
  picsum stock photos, so images don't match product names (e.g. a mountain
  for a charger) — admin pastes real image URLs; real uploads need
  Cloudinary/UploadThing keys from Farhan. bcryptjs Edge-runtime warnings at
  build time only (middleware session check works; no bcrypt call on that path).
- Dev server left running on port 3000. NOT pushed to GitHub (Farhan's order).

## 2026-12-08 — Nav bar fix (Farhan: "The website has no nav bar?")
- The header only had logo + search + Shop/Cart/Sign in — no real navigation menu.
- Added a second nav row in `src/components/site-header.tsx`: Home, Shop All, all 6
  categories (Electronics, Fashion, Home & Living, Sports & Outdoors, Beauty,
  Toys & Games), About, Contact. Sticky with the header, horizontally scrollable
  on mobile. Applies to every page (shared header).
- Local DB was gone after VM replacement: recreated role wd2_user + database
  wd2_store, re-pointed .env (new local password), `prisma db push` + seed
  (6 categories, 30 products, 6 reviews, 2 orders — exact seed state).
- Re-verified: tests 22/22, production build green, home + shop re-screenshot
  with the new nav (verify-shots/nav-home.png, nav-shop.png). Admin page
  screenshot skipped: /admin 302-redirects unauthenticated users to
  localhost:3000 (NEXTAUTH_URL) where nothing listens on this 3001 run —
  local-dev artifact only, not an app bug.
- playwright-core added as devDependency for screenshots (chromium already cached).

## 2026-12-08 — Nav bar redesign v2 (Farhan: "That looks super bad")
- v1 (plain grey text links under the header) rejected by Farhan.
- v2: full-width dark-blue bar (bg-brand-700) with white bold links, generous
  padding, hover state — real-store style. Same 10 links. Verified with a
  1920x1080 screenshot (verify-shots/nav-v2-home-fhd.png).

## 2026-12-08 — Nav bar decision (Farhan picked variant B)
- v1 plain grey row, v2 blue bar, and variant A dark navy header were all
  rejected ("looks super bad"). Farhan picked variant B: clean white header,
  all 10 links inline in a single row next to the logo, search + cart + sign
  in on the right. On mobile the links hide behind a Menu button that opens
  a two-column dropdown. This is the final nav — do not redesign unasked.
- VM replacement during this session wiped Postgres twice; DB rebuilt and
  re-seeded both times (role wd2_user + wd2_store, new local password in .env).

## 2026-12-08 — Cart crash fix (found during gallery work)
- BUG: signed-in users with an item in the cart saw "Application error" on
  /cart. Cause: GET /api/cart returned nested lines
  { productId, quantity, product: {...} } but CartProvider stores flat
  CartLine[] and the cart page calls formatPrice(line.price) — undefined
  price threw in toFixed. Guest carts (localStorage, flat) were unaffected,
  which is why verification missed it.
- FIX: src/app/api/cart/route.ts now returns flat lines
  { productId, quantity, name, slug, price, stock, image }. /api/cart is
  only consumed by CartProvider (verified by grep), so no other caller
  depended on the nested shape.
- Verified live: signed in as Sara (Customer123!), added a charger, /cart
  renders 2 x $34.99 = $69.98 + $4.99 shipping = $74.97, zero page errors
  (verify-shots/cart-fix-logged-in.png). Test cart item cleaned afterwards.
- NOTE: login on a production server needs AUTH_TRUST_HOST=true (next-auth
  v5 defaults trustHost false in production; dev auto-trusts localhost).
  A stale pre-fix server on port 3000 initially masked the fix (EADDRINUSE)
  — kill it before retesting. Set AUTH_TRUST_HOST=true in Vercel env when
  this store is deployed.
