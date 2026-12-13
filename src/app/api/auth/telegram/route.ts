import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assignRole, createUserSession } from "@/lib/auth";
import { verifyTelegramInitData } from "@/lib/telegram";
import { errorResponse } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const telegramUser = verifyTelegramInitData(String(body.initData || ""));
    if (!telegramUser) return NextResponse.json({ error: "Telegram authentication failed" }, { status: 401 });
    const user = await prisma.$transaction(async tx => {
      const account = await tx.telegramAccount.findUnique({ where: { telegramUserId: BigInt(telegramUser.id) } });
      const fullName = [telegramUser.first_name, telegramUser.last_name].filter(Boolean).join(" ") || "Telegram user";
      if (account) {
        await tx.telegramAccount.update({ where: { id: account.id }, data: { username: telegramUser.username, firstName: telegramUser.first_name, lastName: telegramUser.last_name } });
        await tx.userProfile.updateMany({ where: { userId: account.userId }, data: { username: telegramUser.username, photoUrl: telegramUser.photo_url } });
        return tx.user.findUniqueOrThrow({ where: { id: account.userId } });
      }
      return tx.user.create({
        data: {
          profile: { create: { fullName, username: telegramUser.username, photoUrl: telegramUser.photo_url } },
          telegramAccounts: { create: { telegramUserId: BigInt(telegramUser.id), username: telegramUser.username, firstName: telegramUser.first_name, lastName: telegramUser.last_name } }
        }
      });
    });
    await assignRole(user.id, "advertiser");
    const adminIds = (process.env.ADMIN_TELEGRAM_IDS || "").split(",").map(x => x.trim());
    if (adminIds.includes(String(telegramUser.id))) await assignRole(user.id, "admin");
    await createUserSession(user.id);
    const profile = await prisma.userProfile.findUnique({ where: { userId: user.id } });
    return NextResponse.json({ ok: true, user: { id: user.id, profileComplete: Boolean(profile?.phoneNumber && profile.latitude !== null) } });
  } catch (error) { return errorResponse(error); }
}