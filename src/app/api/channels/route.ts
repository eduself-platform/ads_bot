import { NextResponse } from "next/server";
import { requireUser, assignRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { telegramApi } from "@/lib/telegram";
import { errorResponse } from "@/lib/http";
import { jsonSafe } from "@/lib/json-safe";

export async function GET() {
  try {
    const user = await requireUser();
    const channels = await prisma.channel.findMany({
      where: { ownerUserId: user.id },
      include: { category: true, statistics: { orderBy: { sampledAt: "desc" }, take: 1 }, _count: { select: { offers: true, placements: true } } },
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json(jsonSafe({ channels }));
  } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const chatRef = String(body.chat || "").trim();
    if (!chatRef) throw new Error("Telegram kanal username yoki chat ID kerak");
    const chat = await telegramApi<{ id: number; title: string; username?: string; type: string; description?: string }>("getChat", { chat_id: chatRef });
    const me = await telegramApi<{ id: number }>("getMe", {});
    const member = await telegramApi<{ status: string }>("getChatMember", { chat_id: chat.id, user_id: me.id });
    if (!["administrator", "creator"].includes(member.status)) throw new Error("Bot kanal/guruhda administrator bo'lishi kerak");
    const count = await telegramApi<number>("getChatMemberCount", { chat_id: chat.id }).catch(() => 0);
    const type = chat.type === "channel" ? "CHANNEL" : chat.type === "supergroup" ? "SUPERGROUP" : "GROUP";
    const defaultCategory = body.categoryId ? null : await prisma.channelCategory.findUnique({ where: { slug: "umumiy" } });
    const categoryId = typeof body.categoryId === "string" ? body.categoryId : defaultCategory?.id;
    const channel = await prisma.channel.upsert({
      where: { telegramChatId: BigInt(chat.id) },
      update: { ownerUserId: user.id, title: chat.title, username: chat.username, description: chat.description, subscriberCount: count, botMembershipStatus: member.status, status: "PENDING", categoryId },
      create: { ownerUserId: user.id, telegramChatId: BigInt(chat.id), type, title: chat.title, username: chat.username, description: chat.description, subscriberCount: count, botMembershipStatus: member.status, status: "PENDING", categoryId }
    });
    await prisma.channelStatistics.create({ data: { channelId: channel.id, subscriberCount: count, source: "telegram_api" } });
    await assignRole(user.id, "publisher");
    return NextResponse.json(jsonSafe({ channel, message: "Kanal admin tasdig'iga yuborildi" }), { status: 201 });
  } catch (error) { return errorResponse(error); }
}