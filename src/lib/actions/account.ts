"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addressSchema, changePasswordSchema } from "@/lib/validation";

async function currentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function updateProfile(name: string) {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "not-logged-in" };
  const clean = name.trim();
  if (clean.length < 2) return { ok: false, error: "Name must be at least 2 characters" };
  await prisma.user.update({ where: { id: userId }, data: { name: clean } });
  revalidatePath("/account");
  return { ok: true };
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "not-logged-in" };
  const parsed = changePasswordSchema.safeParse({ currentPassword, newPassword });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.passwordHash) return { ok: false, error: "This account uses Google sign-in — no password to change" };
  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) return { ok: false, error: "Current password is incorrect" };
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  });
  return { ok: true };
}

export async function saveAddress(data: unknown, addressId?: string) {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "not-logged-in" };
  const parsed = addressSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const count = await prisma.address.count({ where: { userId } });
  if (addressId) {
    const existing = await prisma.address.findFirst({ where: { id: addressId, userId } });
    if (!existing) return { ok: false, error: "address-not-found" };
    await prisma.address.update({ where: { id: addressId }, data: parsed.data });
  } else {
    await prisma.address.create({
      data: { ...parsed.data, userId, isDefault: count === 0 },
    });
  }
  revalidatePath("/account");
  revalidatePath("/checkout");
  return { ok: true };
}

export async function deleteAddress(addressId: string) {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "not-logged-in" };
  await prisma.address.deleteMany({ where: { id: addressId, userId } });
  revalidatePath("/account");
  revalidatePath("/checkout");
  return { ok: true };
}

export async function setDefaultAddress(addressId: string) {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "not-logged-in" };
  const existing = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!existing) return { ok: false, error: "address-not-found" };
  await prisma.$transaction([
    prisma.address.updateMany({ where: { userId }, data: { isDefault: false } }),
    prisma.address.update({ where: { id: addressId }, data: { isDefault: true } }),
  ]);
  revalidatePath("/account");
  revalidatePath("/checkout");
  return { ok: true };
}
