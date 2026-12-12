"use server";

import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";
import { sendEmail } from "@/lib/email";

export async function register(data: unknown) {
  const parsed = registerSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing?.passwordHash) return { ok: false, error: "An account with this email already exists" };
  if (existing) return { ok: false, error: "This email is already registered with Google sign-in" };
  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await bcrypt.hash(parsed.data.password, 10),
      role: "CUSTOMER",
    },
  });
  return { ok: true };
}

/** Create a password-reset token and email the link (or log it when no email key is set). */
export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  // Always return ok so attackers cannot probe which emails exist.
  if (!user?.passwordHash) return { ok: true };
  const token = crypto.randomBytes(32).toString("hex");
  await prisma.passwordResetToken.create({
    data: { userId: user.id, token, expires: new Date(Date.now() + 60 * 60 * 1000) },
  });
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const link = `${appUrl}/reset-password?token=${token}`;
  const result = await sendEmail({
    to: user.email,
    subject: "Reset your NorthMart password",
    html: `<p>Hi ${user.name ?? "there"},</p><p>Click the link below to reset your NorthMart password. It expires in 1 hour.</p><p><a href="${link}">${link}</a></p>`,
  });
  if (!result.sent) console.log(`[password-reset] ${user.email}: ${link}`);
  return { ok: true };
}

export async function resetPassword(token: string, newPassword: string) {
  if (newPassword.length < 8) return { ok: false, error: "Password must be at least 8 characters" };
  const record = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!record || record.expires < new Date()) return { ok: false, error: "This reset link is invalid or expired" };
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash: await bcrypt.hash(newPassword, 10) } }),
    prisma.passwordResetToken.delete({ where: { id: record.id } }),
  ]);
  return { ok: true };
}
