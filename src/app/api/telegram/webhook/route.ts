import { after, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assignRole } from "@/lib/auth";
import { sendTelegramMessage, telegramApi, verifyTelegramWebhook } from "@/lib/telegram";
import { acceptOffer, rejectOffer } from "@/lib/marketplace";
import { runMarketplaceWorker } from "@/lib/worker";

export const runtime = "nodejs";
type Message = {
  from?: { id: number; first_name?: string; last_name?: string; username?: string };
  chat: { id: number; type: string; title?: string };
  text?: string;
  contact?: { user_id?: number; phone_number: string };
  location?: { latitude: number; longitude: number };
};

async function ensureUser(from: NonNullable<Message["from"]>) {
  const account = await prisma.telegramAccount.findUnique({ where: { telegramUserId: BigInt(from.id) } });
  if (account) return account.userId;
  const user = await prisma.user.create({
    data: {
      profile: { create: { fullName: [from.first_name, from.last_name].filter(Boolean).join(" ") || "Telegram user", username: from.username } },
      telegramAccounts: { create: { telegramUserId: BigInt(from.id), username: from.username, firstName: from.first_name, lastName: from.last_name } }
    }
  });
  await assignRole(user.id, "advertiser");
  return user.id;
}

export async function POST(request: Request) {
  if (!verifyTelegramWebhook(request)) return NextResponse.json({ error: "Invalid webhook secret" }, { status: 401 });
  try {
    const update = await request.json();
    if (update.callback_query) {
      const query = update.callback_query;
      const [type, action, offerId] = String(query.data || "").split(":");
      if (type === "offer" && offerId && (action === "accept" || action === "reject")) {
        const account = await prisma.telegramAccount.findUnique({ where: { telegramUserId: BigInt(query.from.id) } });
        if (!account) throw new Error("User is not registered");
        if (action === "accept") await acceptOffer(offerId, account.userId);
        else await rejectOffer(offerId, account.userId);
        await telegramApi("answerCallbackQuery", { callback_query_id: query.id, text: action === "accept" ? "Taklif qabul qilindi" : "Taklif rad etildi" });
        after(async () => { await runMarketplaceWorker(); });
      }
      return NextResponse.json({ ok: true });
    }
    const message = update.message as Message | undefined;
    if (!message?.from) return NextResponse.json({ ok: true });
    const userId = await ensureUser(message.from);
    const chatId = message.chat.id;
    if (message.contact && message.contact.user_id === message.from.id) {
      await prisma.userProfile.update({ where: { userId }, data: { phoneNumber: message.contact.phone_number } });
      await sendTelegramMessage(chatId, "Telefon raqamingiz saqlandi. Endi lokatsiyangizni yuboring.", { reply_markup: { keyboard: [[{ text: "📍 Lokatsiyani yuborish", request_location: true }]], resize_keyboard: true, one_time_keyboard: true } });
    } else if (message.location) {
      await prisma.userProfile.update({ where: { userId }, data: { latitude: message.location.latitude, longitude: message.location.longitude, locationLabel: "Telegram location", registeredAt: new Date() } });
      await sendTelegramMessage(chatId, "Ro'yxatdan o'tish yakunlandi. AdsBot kabinetini ochishingiz yoki kanal ulashingiz mumkin.", { reply_markup: { remove_keyboard: true, inline_keyboard: [[{ text: "AdsBot kabineti", web_app: { url: process.env.APP_URL || "https://ads-bot-ruby.vercel.app" } }]] } });
    } else if (message.text?.startsWith("/start")) {
      const profile = await prisma.userProfile.findUnique({ where: { userId } });
      if (!profile?.phoneNumber) await sendTelegramMessage(chatId, "AdsBot'ga xush kelibsiz. Ro'yxatdan o'tish uchun telefon raqamingizni yuboring.", { reply_markup: { keyboard: [[{ text: "📱 Telefon raqamni yuborish", request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } });
      else if (profile.latitude === null || profile.latitude === undefined) await sendTelegramMessage(chatId, "Profilni yakunlash uchun lokatsiyangizni yuboring.", { reply_markup: { keyboard: [[{ text: "📍 Lokatsiyani yuborish", request_location: true }]], resize_keyboard: true, one_time_keyboard: true } });
      else await sendTelegramMessage(chatId, "AdsBot marketplace. Reklama yaratish, kanallarni boshqarish va takliflarni ko'rish uchun kabinetni oching. Kanal ulash: /register_channel @username", { reply_markup: { inline_keyboard: [[{ text: "AdsBot kabineti", web_app: { url: process.env.APP_URL || "https://ads-bot-ruby.vercel.app" } }]] } });
    } else if (message.text?.startsWith("/myid")) {
      await sendTelegramMessage(chatId, `Telegram ID: ${message.from.id}`);
    } else if (message.text?.startsWith("/register_channel")) {
      const chatRef = message.text.split(/\s+/)[1];
      if (!chatRef) { await sendTelegramMessage(chatId, "Foydalanish: /register_channel @kanal_username"); return NextResponse.json({ ok: true }); }
      const chat = await telegramApi<{ id: number; title: string; username?: string; type: string; description?: string }>("getChat", { chat_id: chatRef });
      const me = await telegramApi<{ id: number }>("getMe", {});
      const member = await telegramApi<{ status: string }>("getChatMember", { chat_id: chat.id, user_id: me.id });
      if (!["administrator", "creator"].includes(member.status)) throw new Error("Bot kanal administrator emas");
      const count = await telegramApi<number>("getChatMemberCount", { chat_id: chat.id }).catch(() => 0);
      const defaultCategory = await prisma.channelCategory.findUnique({ where: { slug: "umumiy" } });
      await prisma.channel.upsert({
        where: { telegramChatId: BigInt(chat.id) },
        update: { ownerUserId: userId, title: chat.title, username: chat.username, subscriberCount: count, botMembershipStatus: member.status, status: "PENDING", categoryId: defaultCategory?.id },
        create: { ownerUserId: userId, telegramChatId: BigInt(chat.id), type: chat.type === "channel" ? "CHANNEL" : chat.type === "supergroup" ? "SUPERGROUP" : "GROUP", title: chat.title, username: chat.username, description: chat.description, subscriberCount: count, botMembershipStatus: member.status, status: "PENDING", categoryId: defaultCategory?.id }
      });
      await assignRole(userId, "publisher");
      await sendTelegramMessage(chatId, "Kanal admin tekshiruviga yuborildi.");
    } else {
      await sendTelegramMessage(chatId, "Buyruqlar: /start, /register_channel @username");
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Webhook error" }, { status: 200 });
  }
}