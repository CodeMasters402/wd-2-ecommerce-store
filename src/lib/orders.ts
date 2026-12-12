import { prisma } from "./prisma";
import { sendEmail, orderConfirmationHtml } from "./email";
import { formatPrice } from "./money";

/**
 * Mark the order behind a Stripe Checkout Session as PAID, decrement stock and
 * empty the buyer's cart. Idempotent: calling it twice for the same session is safe.
 * This is the ONLY place an order becomes PAID — never from the browser.
 */
export async function fulfillOrderBySession(
  stripeSessionId: string
): Promise<{ ok: boolean; reason: string; orderId?: string }> {
  const order = await prisma.order.findFirst({
    where: { stripeSessionId },
    include: { items: true, user: true },
  });
  if (!order) return { ok: false, reason: "order-not-found" };
  if (order.status !== "PENDING") return { ok: true, reason: "already-processed", orderId: order.id };

  await prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      if (!item.productId) continue;
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) continue;
      const newStock = Math.max(0, product.stock - item.quantity);
      await tx.product.update({ where: { id: item.productId }, data: { stock: newStock } });
    }
    await tx.order.update({ where: { id: order.id }, data: { status: "PAID" } });
    await tx.cartItem.deleteMany({ where: { userId: order.userId } });
  });

  await sendEmail({
    to: order.user.email,
    subject: `Your NorthMart order ${order.orderNumber} is confirmed`,
    html: orderConfirmationHtml(order.orderNumber, order.user.name ?? "customer", formatPrice(Number(order.total))),
  });

  return { ok: true, reason: "fulfilled", orderId: order.id };
}
