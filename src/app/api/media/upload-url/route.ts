import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createUploadUrl } from "@/lib/storage";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export const runtime = "nodejs";
const allowed = new Set(["image/jpeg", "image/png", "image/webp", "video/mp4"]);

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const adId = String(body.advertisementId || "");
    const contentType = String(body.contentType || "");
    const size = Number(body.size || 0);
    if (!allowed.has(contentType)) return NextResponse.json({ error: "Unsupported media type" }, { status: 415 });
    const max = contentType.startsWith("video/") ? 100 * 1024 * 1024 : 20 * 1024 * 1024;
    if (!Number.isFinite(size) || size <= 0 || size > max) return NextResponse.json({ error: "File size limit exceeded" }, { status: 413 });
    const ad = await prisma.advertisement.findFirst({ where: { id: adId, advertiserId: user.id, status: "DRAFT" } });
    if (!ad) return NextResponse.json({ error: "Draft advertisement not found" }, { status: 404 });
    const ext = contentType.split("/")[1].replace("jpeg", "jpg");
    const key = `users/${user.id}/ads/${ad.id}/${randomUUID()}.${ext}`;
    return NextResponse.json({ uploadUrl: await createUploadUrl(key, contentType), storageKey: key, method: "PUT", headers: { "Content-Type": contentType } });
  } catch (error) { return errorResponse(error); }
}