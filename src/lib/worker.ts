import { prisma } from "@/lib/prisma";
import { createDownloadUrl } from "@/lib/storage";
import { sendTelegramMessage, telegramApi } from "@/lib/telegram";
import { acceptOffer, rejectOffer, createOffersForPaidAdvertisement } from "@/lib/marketplace";

async function processEvent(event: { id: string; eventType: string; payload: unknown }) {
  const payload = event.payload as Record<string, string>;
  if (event.eventType === "CREATE_OFFERS") {
    await createOffersForPaidAdvertisement(payload.advertisementId);
    return;
  }
  if (event.eventType === "OFFER_NOTIFY") {
    const offer = await prisma.advertisementOffer.findUnique({
      where: { id: payload.offerId },
      include: { publisher: { include: { telegramAccounts: true } }, channel: true, advertisement: true }
    });
    const telegramId = offer?.publisher.telegramAccounts[0]?.telegramUserId;
    if (offer && telegramId) {
      await sendTelegramMessage(telegramId, `Yangi reklama taklifi: ${offer.advertisement.title}\nKanal: ${offer.channel.title}\nNarx: ${offer.offeredPrice} ${offer.currency}\nMuddati: ${offer.durationHours || 24} soat`, {
        reply_markup: { inline_keyboard: [[
          { text: "Qabul qilish", callback_data: `offer:accept:${offer.id}` },
          { text: "Rad etish", callback_data: `offer:reject:${offer.id}` }
        ]] }
      });
    }
    return;
  }
  if (event.eventType === "PLACEMENT_PUBLISH") {
    const placement = await prisma.advertisementPlacement.findUnique({
      where: { id: payload.placementId },
      include: {
        advertisement: { include: { media: { orderBy: { sortOrder: "asc" } }, buttons: { orderBy: [{ rowIndex: "asc" }, { sortOrder: "asc" }] } } },
        channel: true, offer: true
      }
    });
    if (!placement || placement.status !== "QUEUED") return;
    await prisma.advertisementPlacement.update({ where: { id: placement.id }, data: { status: "PUBLISHING" } });
    const caption = [placement.advertisement.caption, placement.advertisement.targetUrl].filter(Boolean).join("\n\n").slice(0, 1024);
    const media = placement.advertisement.media[0];
    const replyMarkup = placement.advertisement.buttons.length ? {
      inline_keyboard: placement.advertisement.buttons.map(button => [{ text: button.label, url: button.url }])
    } : undefined;
    let sent: { message_id: number };
    if (media?.storageKey && media.mediaType === "PHOTO") {
      sent = await telegramApi("sendPhoto", { chat_id: placement.channel.telegramChatId.toString(), photo: await createDownloadUrl(media.storageKey), caption, reply_markup: replyMarkup }) as { message_id: number };
    } else if (media?.storageKey && media.mediaType === "VIDEO") {
      sent = await telegramApi("sendVideo", { chat_id: placement.channel.telegramChatId.toString(), video: await createDownloadUrl(media.storageKey), caption, reply_markup: replyMarkup }) as { message_id: number };
    } else {
      sent = await telegramApi("sendMessage", { chat_id: placement.channel.telegramChatId.toString(), text: caption || placement.advertisement.title, reply_markup: replyMarkup }) as { message_id: number };
    }
    const duration = placement.offer.durationHours || 24;
    await prisma.advertisementPlacement.update({
      where: { id: placement.id },
      data: { status: "PUBLISHED", telegramMessageId: BigInt(sent.message_id), publishedAt: new Date(), scheduledDeleteAt: new Date(Date.now() + duration * 3600000) }
    });
    return;
  }
  if (event.eventType === "NOTIFICATION_SEND") {
    const account = await prisma.telegramAccount.findFirst({ where: { userId: payload.userId } });
    if (account) await sendTelegramMessage(account.telegramUserId, payload.text || "AdsBot yangiligi");
  }
}

export async function runMarketplaceWorker(round = 0): Promise<{ processed: number; dueRemoved: number }> {
  const events = await prisma.outboxEvent.findMany({ where: { status: "PENDING", availableAt: { lte: new Date() } }, orderBy: { createdAt: "asc" }, take: 20 });
  let processed = 0;
  for (const event of events) {
    const claim = await prisma.outboxEvent.updateMany({ where: { id: event.id, status: "PENDING" }, data: { status: "PROCESSING", attempts: { increment: 1 } } });
    if (!claim.count) continue;
    try {
      await processEvent(event);
      await prisma.outboxEvent.update({ where: { id: event.id }, data: { status: "PROCESSED", processedAt: new Date(), lastError: null } });
      processed++;
    } catch (error) {
      const attempts = (await prisma.outboxEvent.findUnique({ where: { id: event.id }, select: { attempts: true } }))?.attempts ?? 1;
      if (event.eventType === "PLACEMENT_PUBLISH") {
        await prisma.advertisementPlacement.updateMany({
          where: { id: event.aggregateId, status: "PUBLISHING" },
          data: { status: attempts >= 5 ? "FAILED" : "QUEUED", errorMessage: error instanceof Error ? error.message.slice(0, 1000) : "Publish failed" }
        });
      }
      await prisma.outboxEvent.update({
        where: { id: event.id },
        data: { status: attempts >= 5 ? "FAILED" : "PENDING", availableAt: new Date(Date.now() + Math.min(3600000, 30000 * 2 ** attempts)), lastError: error instanceof Error ? error.message.slice(0, 1000) : "Worker error" }
      });
    }
  }
  const due = await prisma.advertisementPlacement.findMany({
    where: { status: "PUBLISHED", scheduledDeleteAt: { lte: new Date() }, telegramMessageId: { not: null } },
    include: { channel: true }, take: 20
  });
  for (const placement of due) {
    try {
      await telegramApi("deleteMessage", { chat_id: placement.channel.telegramChatId.toString(), message_id: Number(placement.telegramMessageId) });
      await prisma.advertisementPlacement.update({ where: { id: placement.id }, data: { status: "REMOVED" } });
    } catch (error) {
      await prisma.advertisementPlacement.update({ where: { id: placement.id }, data: { status: "FAILED", errorMessage: error instanceof Error ? error.message : "Delete failed" } });
    }
  }
  const dueRemoved = due.length;
  const remaining = round < 4 ? await prisma.outboxEvent.count({ where: { status: "PENDING", availableAt: { lte: new Date() } } }) : 0;
  if (remaining > 0) {
    const next: { processed: number; dueRemoved: number } = await runMarketplaceWorker(round + 1);
    processed += next.processed;
    return { processed, dueRemoved: dueRemoved + next.dueRemoved };
  }
  return { processed, dueRemoved };
}

export async function handleOfferCallback(action: "accept" | "reject", offerId: string, telegramUserId: bigint) {
  const account = await prisma.telegramAccount.findUnique({ where: { telegramUserId } });
  if (!account) throw new Error("Telegram account is not registered");
  if (action === "accept") await acceptOffer(offerId, account.userId);
  else await rejectOffer(offerId, account.userId);
}