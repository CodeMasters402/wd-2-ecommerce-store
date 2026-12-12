"use server";

import { z } from "zod";
import { sendEmail } from "@/lib/email";

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  subject: z.string().min(2).max(200),
  message: z.string().min(10).max(2000),
});

/** Contact form: emails the shop owner via Resend when configured; otherwise logs it. */
export async function sendContactMessage(data: unknown) {
  const parsed = contactSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const to = process.env.CONTACT_EMAIL ?? "admin@northmart.store";
  const result = await sendEmail({
    to,
    subject: `NorthMart contact: ${parsed.data.subject}`,
    html: `<p>From: ${parsed.data.name} &lt;${parsed.data.email}&gt;</p><p>${parsed.data.message.replace(/\n/g, "<br>")}</p>`,
  });
  return { ok: true, emailed: result.sent };
}
