import { after, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { runMarketplaceWorker } from "@/lib/worker";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const ad = await prisma.advertisement.findFirst({ where: { id, advertiserId: user.id } });
    if (!ad || !["DRAFT", "CHANGES_REQUESTED"].includes(ad.status)) throw new Error("Advertisement cannot be submitted");
    const updated = await prisma.advertisement.update({ where: { id }, data: { status: "PENDING_REVIEW", submittedAt: new Date() } });
    await prisma.outboxEvent.create({ data: { aggregateType: "advertisement", aggregateId: id, eventType: "NOTIFICATION_SEND", payload: { userId: user.id, text: "Reklamangiz moderatsiyaga yuborildi." } } });
    after(async () => { await runMarketplaceWorker(); });
    return NextResponse.json({ ad: updated });
  } catch (error) { return errorResponse(error); }
}