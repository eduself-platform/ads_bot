import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createDownloadUrl } from "@/lib/storage";
import { errorResponse } from "@/lib/http";

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const media = await prisma.advertisementMedia.findUnique({ where: { id }, include: { advertisement: true } });
    if (!media?.storageKey) return NextResponse.json({ error: "Media not found" }, { status: 404 });
    const admin = await prisma.userRole.findFirst({ where: { userId: user.id, role: { key: "admin" } } });
    if (!admin && media.advertisement.advertiserId !== user.id) {
      const placement = await prisma.advertisementPlacement.findFirst({ where: { advertisementId: media.advertisementId, channel: { ownerUserId: user.id } } });
      if (!placement) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ url: await createDownloadUrl(media.storageKey) });
  } catch (error) { return errorResponse(error); }
}