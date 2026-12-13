import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteStoredObject } from "@/lib/storage";
import { errorResponse } from "@/lib/http";

export async function DELETE(_: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const media = await prisma.advertisementMedia.findUnique({ where: { id }, include: { advertisement: true } });
    if (!media) return NextResponse.json({ error: "Media not found" }, { status: 404 });
    if (media.advertisement.advertiserId !== user.id || media.advertisement.status !== "DRAFT") return NextResponse.json({ error: "Only media in your draft advertisements can be deleted" }, { status: 403 });
    if (media.storageKey) await deleteStoredObject(media.storageKey);
    await prisma.advertisementMedia.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) { return errorResponse(error); }
}