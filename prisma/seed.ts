import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CATEGORIES, PRODUCTS } from "./seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding NorthMart...");

  const adminHash = await bcrypt.hash("Admin123!", 10);
  const customerHash = await bcrypt.hash("Customer123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@northmart.store" },
    update: { passwordHash: adminHash, role: "ADMIN", name: "Ayesha Khan" },
    create: { email: "admin@northmart.store", name: "Ayesha Khan", passwordHash: adminHash, role: "ADMIN" },
  });

  const sara = await prisma.user.upsert({
    where: { email: "sara.ahmed@example.com" },
    update: { passwordHash: customerHash, name: "Sara Ahmed" },
    create: { email: "sara.ahmed@example.com", name: "Sara Ahmed", passwordHash: customerHash, role: "CUSTOMER" },
  });

  const bilal = await prisma.user.upsert({
    where: { email: "bilal.razzaq@example.com" },
    update: { passwordHash: customerHash, name: "Bilal Razzaq" },
    create: { email: "bilal.razzaq@example.com", name: "Bilal Razzaq", passwordHash: customerHash, role: "CUSTOMER" },
  });

  const catIds: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, image: c.image },
      create: { name: c.name, slug: c.slug, description: c.description, image: c.image },
    });
    catIds[c.slug] = cat.id;
  }

  const productIds: Record<string, string> = {};
  for (const p of PRODUCTS) {
    const prod = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name, description: p.desc, specifications: p.spec,
        price: p.price, compareAtPrice: p.compareAt, stock: p.stock,
        categoryId: catIds[p.cat], isActive: true,
        images: [
          `https://picsum.photos/seed/northmart-${p.slug}/800/800`,
          `https://picsum.photos/seed/northmart-${p.slug}-b/800/800`,
        ],
      },
      create: {
        name: p.name, slug: p.slug, description: p.desc, specifications: p.spec,
        price: p.price, compareAtPrice: p.compareAt, stock: p.stock,
        categoryId: catIds[p.cat], isActive: true,
        images: [
          `https://picsum.photos/seed/northmart-${p.slug}/800/800`,
          `https://picsum.photos/seed/northmart-${p.slug}-b/800/800`,
        ],
      },
    });
    productIds[p.slug] = prod.id;
  }

  // A few reviews so product pages show ratings.
  const reviewRows = [
    { userId: sara.id, productId: productIds["wireless-noise-cancelling-headphones"], rating: 5, comment: "Excellent sound and the battery really does last all week. Very comfortable for long calls." },
    { userId: bilal.id, productId: productIds["wireless-noise-cancelling-headphones"], rating: 4, comment: "Great value for the price. Noise cancelling is strong, case is a bit bulky." },
    { userId: sara.id, productId: productIds["smartwatch-series-5"], rating: 5, comment: "Sleep tracking is accurate and the screen is beautiful even in sunlight." },
    { userId: bilal.id, productId: productIds["running-sneakers"], rating: 5, comment: "Light and comfortable, true to size. Already ran 50km in them." },
    { userId: sara.id, productId: productIds["ceramic-pour-over-coffee-set"], rating: 4, comment: "Beautiful set, makes a lovely cup. The carafe is smaller than it looks in photos." },
    { userId: bilal.id, productId: productIds["insulated-steel-water-bottle-1l"], rating: 5, comment: "Keeps water cold all day in the Lahore heat. No leaks at all." },
  ];
  for (const r of reviewRows) {
    await prisma.review.upsert({
      where: { userId_productId: { userId: r.userId, productId: r.productId } },
      update: { rating: r.rating, comment: r.comment },
      create: r,
    });
  }

  // Two historical orders so the admin dashboard has something to show.
  const headphones = await prisma.product.findUniqueOrThrow({ where: { slug: "wireless-noise-cancelling-headphones" } });
  const bottle = await prisma.product.findUniqueOrThrow({ where: { slug: "insulated-steel-water-bottle-1l" } });
  const serum = await prisma.product.findUniqueOrThrow({ where: { slug: "vitamin-c-face-serum-30ml" } });

  const existing = await prisma.order.findFirst({ where: { orderNumber: "NM-10001" } });
  if (!existing) {
    const subtotal1 = Number(headphones.price) + 2 * Number(bottle.price);
    await prisma.order.create({
      data: {
        orderNumber: "NM-10001", userId: sara.id, status: "DELIVERED",
        subtotal: subtotal1, shipping: 0, total: subtotal1,
        shippingName: "Sara Ahmed", shippingPhone: "+92 300 1234567",
        shippingStreet: "12-B Gulberg III", shippingCity: "Lahore",
        shippingPostal: "54660", shippingCountry: "Pakistan",
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            { productId: headphones.id, name: headphones.name, price: headphones.price, quantity: 1, image: headphones.images[0] },
            { productId: bottle.id, name: bottle.name, price: bottle.price, quantity: 2, image: bottle.images[0] },
          ],
        },
      },
    });
    const subtotal2 = Number(serum.price);
    await prisma.order.create({
      data: {
        orderNumber: "NM-10002", userId: bilal.id, status: "PAID",
        subtotal: subtotal2, shipping: 4.99, total: subtotal2 + 4.99,
        shippingName: "Bilal Razzaq", shippingPhone: "+92 321 7654321",
        shippingStreet: "45 F-7 Markaz", shippingCity: "Islamabad",
        shippingPostal: "44000", shippingCountry: "Pakistan",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            { productId: serum.id, name: serum.name, price: serum.price, quantity: 1, image: serum.images[0] },
          ],
        },
      },
    });
  }

  console.log(`Seeded: admin=${admin.email}, customers=${sara.email}, ${bilal.email}`);
  console.log(`Seeded: ${CATEGORIES.length} categories, ${PRODUCTS.length} products, ${reviewRows.length} reviews, 2 orders`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
