import { prisma } from "@/lib/prisma";

export async function createOffersForPaidAdvertisement(advertisementId: string) {
  const ad = await prisma.advertisement.findUnique({ where: { id: advertisementId }, include: { package: { include: { channelCategories: true } } } });
  if (!ad) throw new Error("Advertisement not found");
  const categoryIds = ad.package?.channelCategories.map(x => x.channelCategoryId) || [];
  const channels = await prisma.channel.findMany({
    where: { status: "APPROVED", owner: { status: "ACTIVE" }, ...(categoryIds.length ? { categoryId: { in: categoryIds } } : ad.categoryId ? { categoryId: ad.categoryId } : {}) }
  });
  for (const channel of channels) {
    const offer = await prisma.advertisementOffer.upsert({
      where: { advertisementId_channelId: { advertisementId, channelId: channel.id } }, update: {},
      create: { advertisementId, channelId: channel.id, publisherId: channel.ownerUserId, offeredPrice: ad.package?.price ?? ad.budget ?? 0, currency: ad.currency, durationHours: ad.package?.durationHours ?? 24, expiresAt: new Date(Date.now() + 48 * 3600000) }
    });
    await prisma.outboxEvent.create({ data: { aggregateType: "offer", aggregateId: offer.id, eventType: "OFFER_NOTIFY", payload: { offerId: offer.id } } });
  }
  await prisma.advertisement.update({ where: { id: advertisementId }, data: { status: "DISTRIBUTING" } });
  return channels.length;
}

export async function acceptOffer(offerId: string, userId: string) {
  return prisma.$transaction(async tx => {
    const offer = await tx.advertisementOffer.findFirst({ where: { id: offerId, publisherId: userId, status: "PENDING", expiresAt: { gt: new Date() } } });
    if (!offer) throw new Error("Offer not found or expired");
    await tx.advertisementOffer.update({ where: { id: offer.id }, data: { status: "ACCEPTED", respondedAt: new Date() } });
    const placement = await tx.advertisementPlacement.create({ data: { offerId: offer.id, advertisementId: offer.advertisementId, channelId: offer.channelId, status: "QUEUED" } });
    await tx.outboxEvent.create({ data: { aggregateType: "placement", aggregateId: placement.id, eventType: "PLACEMENT_PUBLISH", payload: { placementId: placement.id } } });
    return placement;
  });
}
export async function rejectOffer(offerId: string, userId: string) {
  const result = await prisma.advertisementOffer.updateMany({ where: { id: offerId, publisherId: userId, status: "PENDING" }, data: { status: "REJECTED", respondedAt: new Date() } });
  if (!result.count) throw new Error("Offer not found or already answered");
}

export async function reviewPayment(paymentId: string, adminId: string, action: "confirm" | "reject", note?: string) {
  return prisma.$transaction(async tx => {
    const current = await tx.payment.findUnique({ where: { id: paymentId } });
    if (!current || !["RECEIPT_SUBMITTED", "UNDER_REVIEW"].includes(current.status)) throw new Error("Payment is not awaiting review");
    const updated = await tx.payment.update({ where: { id: paymentId }, data: { status: action === "confirm" ? "CONFIRMED" : "REJECTED", reviewedBy: adminId, reviewedAt: new Date() } });
    await tx.paymentReceipt.updateMany({ where: { paymentId }, data: { reviewNote: note || null, reviewedAt: new Date() } });
    if (action === "confirm") {
      await tx.advertisement.update({ where: { id: current.advertisementId }, data: { status: "PAID" } });
      await tx.transaction.create({ data: { userId: current.payerUserId, paymentId, type: "PAYMENT_IN", amount: current.amount, currency: current.currency } });
      await tx.outboxEvent.create({ data: { aggregateType: "advertisement", aggregateId: current.advertisementId, eventType: "CREATE_OFFERS", payload: { advertisementId: current.advertisementId } } });
    }
    await tx.auditLog.create({ data: { actorId: adminId, action: `PAYMENT_${action.toUpperCase()}`, entityType: "Payment", entityId: paymentId, after: { status: action === "confirm" ? "CONFIRMED" : "REJECTED", note } } });
    return updated;
  });
}