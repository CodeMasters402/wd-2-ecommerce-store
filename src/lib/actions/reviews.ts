"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validation";

/** Only customers who bought the product (in a PAID+ order) may review it. */
export async function submitReview(productId: string, data: unknown) {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "not-logged-in" };
  const parsed = reviewSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const bought = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: { userId: session.user.id, status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
    },
  });
  if (!bought) return { ok: false, error: "Only customers who bought this product can review it" };

  await prisma.review.upsert({
    where: { userId_productId: { userId: session.user.id, productId } },
    update: { rating: parsed.data.rating, comment: parsed.data.comment },
    create: { userId: session.user.id, productId, rating: parsed.data.rating, comment: parsed.data.comment },
  });
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (product) revalidatePath(`/products/${product.slug}`);
  return { ok: true };
}
