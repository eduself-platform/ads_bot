import { NextResponse } from "next/server";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { requireUser } from "@/lib/auth";
import { storageClient } from "@/lib/storage";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";
import { jsonSafe } from "@/lib/json-safe";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const adId = String(body.advertisementId || "");
    const key = String(body.storageKey || "");
    if (!key.startsWith(`users/${user.id}/ads/${adId}/`)) throw new Error("Invalid storage key");
    const ad = await prisma.advertisement.findFirst({ where: { id: adId, advertiserId: user.id, status: "DRAFT" } });
    if (!ad || !storageClient) throw new Error("Draft advertisement or storage not found");
    const head = await storageClient.send(new HeadObjectCommand({ Bucket: env.STORAGE_BUCKET, Key: key }));
    const mime = head.ContentType || "";
    const mediaType = mime.startsWith("image/") ? "PHOTO" : mime.startsWith("video/") ? "VIDEO" : null;
    if (!mediaType) throw new Error("Unsupported uploaded media");
    const maxSize = mediaType === "VIDEO" ? 100 * 1024 * 1024 : 20 * 1024 * 1024;
    if (!head.ContentLength || head.ContentLength > maxSize) throw new Error("Uploaded file is empty or exceeds the media size limit");
    const media = await prisma.advertisementMedia.create({
      data: { advertisementId: adId, mediaType, storageKey: key, mimeType: mime, fileSize: BigInt(head.ContentLength || 0), sortOrder: Number(body.sortOrder || 0) }
    });
    return NextResponse.json(jsonSafe({ media }), { status: 201 });
  } catch (error) { return errorResponse(error); }
}