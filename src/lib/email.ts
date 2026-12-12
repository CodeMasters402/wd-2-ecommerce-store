// Order + status emails via Resend. When RESEND_API_KEY is not set (local dev),
// the email is logged to the server console instead of sent — the store still works.

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailInput): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM ?? "NorthMart <orders@northmart.store>";
  if (!apiKey) {
    console.log(`[email:dev] To: ${to}\nSubject: ${subject}\n${html.replace(/<[^>]+>/g, "")}`);
    return { sent: false, reason: "RESEND_API_KEY not configured — email logged to console" };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, html }),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error("[email] Resend error:", res.status, text);
    return { sent: false, reason: `Resend error ${res.status}` };
  }
  return { sent: true };
}

export function orderConfirmationHtml(orderNumber: string, name: string, total: string): string {
  return `<h1>Thanks for your order, ${name}!</h1><p>Your NorthMart order <strong>${orderNumber}</strong> is confirmed and being prepared.</p><p>Total paid: <strong>${total}</strong></p><p>You can track it anytime in My account → Orders.</p>`;
}

export function orderStatusHtml(orderNumber: string, name: string, status: string): string {
  return `<h1>Your order ${orderNumber} is now ${status.toLowerCase()}.</h1><p>Hi ${name},</p><p>Your NorthMart order <strong>${orderNumber}</strong> has been updated to <strong>${status}</strong>.</p><p>Track it anytime in My account → Orders.</p>`;
}
