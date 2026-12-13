import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const ad = await prisma.advertisement.findUnique({ where: { id }, include: { package: true } });
    if (!ad || ad.status !== "PENDING_REVIEW") throw new Error("Advertisement is not awaiting moderation");
    const action = String(body.action);
    if (action === "approve") {
      const amount = ad.package?.price ?? ad.budget;
      if (!amount) throw new Error("Advertisement price is not configured");
      const updated = await prisma.advertisement.update({ where: { id }, data: { status: "AWAITING_PAYMENT", approvedAt: new Date() } });
      const paymentMethod = await prisma.paymentMethod.findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
      const payment = await prisma.payment.create({ data: { advertisementId: id, payerUserId: ad.advertiserId, amount, currency: ad.currency, status: "AWAITING_RECEIPT", methodId: paymentMethod?.id } });
      await prisma.auditLog.create({ data: { actorId: admin.id, action: "ADVERTISEMENT_APPROVED", entityType: "Advertisement", entityId: id } });
      await prisma.outboxEvent.create({ data: { aggregateType: "advertisement", aggregateId: id, eventType: "NOTIFICATION_SEND", payload: { userId: ad.advertiserId, text: `Reklamangiz tasdiqlandi. To'lov miqdori: ${amount} ${ad.currency}. Chekni yuklang.` } } });
      return NextResponse.json({ ad: updated, payment });
    }
    if (action === "reject" || action === "request_changes") {
      const updated = await prisma.advertisement.update({ where: { id }, data: { status: action === "reject" ? "REJECTED" : "CHANGES_REQUESTED" } });
      await prisma.auditLog.create({ data: { actorId: admin.id, action: action.toUpperCase(), entityType: "Advertisement", entityId: id, after: { note: String(body.note || "") } } });
      await prisma.outboxEvent.create({ data: { aggregateType: "advertisement", aggregateId: id, eventType: "NOTIFICATION_SEND", payload: { userId: ad.advertiserId, text: action === "reject" ? `Reklama rad etildi. ${body.note || ""}` : `Tuzatish talab qilindi: ${body.note || ""}` } } });
      return NextResponse.json({ ad: updated });
    }
    return NextResponse.json({ error: "Invalid moderation action" }, { status: 400 });
  } catch (error) { return errorResponse(error); }
}