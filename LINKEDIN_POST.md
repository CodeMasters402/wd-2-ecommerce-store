# LinkedIn post — WD-2 Full-Stack E-commerce Store (DRAFT ONLY — do not create a LinkedIn Project entry)

I just finished building NorthMart, a complete full-stack e-commerce store — the fifth project in my 15-project portfolio.

Customers can browse 30 products across 6 categories, filter and search, save items to a wishlist, and check out with Stripe (test mode). Guest carts merge into the account on login, and orders can be tracked from Paid to Delivered.

On the admin side: a dashboard with revenue, orders and a 30-day sales chart, plus full product, category, order and customer management — with role-based access so only admins get in.

The part I am proudest of: payments are done properly. An order is only marked paid by the Stripe webhook, never from the browser, stock is re-checked before payment, and stock only drops when the payment actually lands.

Built with Next.js 15, TypeScript, Tailwind, Prisma, PostgreSQL, Auth.js and Stripe. Next up in the portfolio: a real-time API ingestion pipeline.

#WebDevelopment #NextJS #FullStack #Ecommerce #PostgreSQL #Stripe
