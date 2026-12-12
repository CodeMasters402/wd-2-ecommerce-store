"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productSchema, categorySchema } from "@/lib/validation";
import { sendEmail, orderStatusHtml } from "@/lib/email";
import type { OrderStatus } from "@prisma/client";

export async function upsertProduct(data: unknown, productId?: string) {
  await requireAdmin();
  const parsed = productSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (d.compareAtPrice != null && d.compareAtPrice <= d.price)
    return { ok: false, error: "Compare-at price must be higher than the selling price" };
  if (productId) {
    const clash = await prisma.product.findFirst({ where: { slug: d.slug, NOT: { id: productId } } });
    if (clash) return { ok: false, error: "Another product already uses this slug" };
    await prisma.product.update({ where: { id: productId }, data: d });
  } else {
    const clash = await prisma.product.findUnique({ where: { slug: d.slug } });
    if (clash) return { ok: false, error: "Another product already uses this slug" };
    await prisma.product.create({ data: d });
  }
  revalidatePath("/admin/products");
  revalidatePath("/products");
  return { ok: true };
}

export async function deleteProduct(productId: string) {
  await requireAdmin();
  await prisma.product.delete({ where: { id: productId } });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  return { ok: true };
}

export async function upsertCategory(data: unknown, categoryId?: string) {
  await requireAdmin();
  const parsed = categorySchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = { ...parsed.data, image: parsed.data.image || null };
  if (categoryId) {
    const clash = await prisma.category.findFirst({ where: { slug: d.slug, NOT: { id: categoryId } } });
    if (clash) return { ok: false, error: "Another category already uses this slug" };
    await prisma.category.update({ where: { id: categoryId }, data: d });
  } else {
    const clash = await prisma.category.findUnique({ where: { slug: d.slug } });
    if (clash) return { ok: false, error: "Another category already uses this slug" };
    await prisma.category.create({ data: d });
  }
  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteCategory(categoryId: string) {
  await requireAdmin();
  const used = await prisma.product.count({ where: { categoryId } });
  if (used > 0) return { ok: false, error: `Cannot delete — ${used} product(s) still use this category` };
  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { ok: true };
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  await requireAdmin();
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: { user: true },
  });
  await sendEmail({
    to: order.user.email,
    subject: `Your NorthMart order ${order.orderNumber} is now ${status.toLowerCase()}`,
    html: orderStatusHtml(order.orderNumber, order.user.name ?? "customer", status),
  });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/account");
  return { ok: true };
}
