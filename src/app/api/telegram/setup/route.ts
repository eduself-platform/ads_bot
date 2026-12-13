import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { setTelegramWebhook } from "@/lib/telegram";
import { errorResponse } from "@/lib/http";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) await requireAdmin();
    const url = process.env.APP_URL;
    if (!url || !process.env.TELEGRAM_WEBHOOK_SECRET) throw new Error("APP_URL and TELEGRAM_WEBHOOK_SECRET must be configured");
    const webhook = `${url.replace(/\/$/, "")}/api/telegram/webhook`;
    await setTelegramWebhook(webhook);
    return NextResponse.json({ ok: true, webhook });
  } catch (error) { return errorResponse(error); }
}