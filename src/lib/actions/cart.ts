"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { clampQty } from "@/lib/money";

export interface GuestCartItem {
  productId: string;
  quantity: number;
}

async function currentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

/** Add a product to the logged-in user's cart (quantity capped at stock). */
export async function addToCart(productId: string, quantity: number) {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "not-logged-in" };
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) return { ok: false, error: "product-not-found" };
  const qty = clampQty(quantity, product.stock);
  if (qty === 0) return { ok: false, error: "out-of-stock" };

  const existing = await prisma.cartItem.findUnique({ where: { userId_productId: { userId, productId } } });
  const newQty = clampQty((existing?.quantity ?? 0) + qty, product.stock);
  await prisma.cartItem.upsert({
    where: { userId_productId: { userId, productId } },
    update: { quantity: newQty },
    create: { userId, productId, quantity: newQty },
  });
  revalidatePath("/cart");
  return { ok: true, quantity: newQty };
}

export async function updateCartQty(productId: string, quantity: number) {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "not-logged-in" };
  if (quantity <= 0) return removeFromCart(productId);
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return { ok: false, error: "product-not-found" };
  const qty = clampQty(quantity, product.stock);
  await prisma.cartItem.update({
    where: { userId_productId: { userId, productId } },
    data: { quantity: qty },
  });
  revalidatePath("/cart");
  return { ok: true, quantity: qty };
}

export async function removeFromCart(productId: string) {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "not-logged-in" };
  await prisma.cartItem.delete({ where: { userId_productId: { userId, productId } } }).catch(() => null);
  revalidatePath("/cart");
  return { ok: true };
}

/** Merge the guest (localStorage) cart into the account cart after login. */
export async function mergeGuestCart(items: GuestCartItem[]) {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "not-logged-in" };
  for (const item of items) {
    const product = await prisma.product.findUnique({ where: { id: item.productId } });
    if (!product || !product.isActive || product.stock <= 0) continue;
    const qty = clampQty(item.quantity, product.stock);
    const existing = await prisma.cartItem.findUnique({ where: { userId_productId: { userId, productId: item.productId } } });
    const newQty = clampQty((existing?.quantity ?? 0) + qty, product.stock);
    await prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId: item.productId } },
      update: { quantity: newQty },
      create: { userId, productId: item.productId, quantity: newQty },
    });
  }
  revalidatePath("/cart");
  return { ok: true };
}

export async function getServerCart() {
  const userId = await currentUserId();
  if (!userId) return [];
  return prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { createdAt: "asc" },
  });
}
