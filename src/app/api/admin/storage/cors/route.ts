import { NextResponse } from "next/server";
import { PutBucketCorsCommand } from "@aws-sdk/client-s3";
import { requireAdmin } from "@/lib/auth";
import { storageClient } from "@/lib/storage";
import { env } from "@/lib/env";
import { errorResponse } from "@/lib/http";

export const runtime = "nodejs";

export async function POST() {
  try {
    await requireAdmin();
    if (!storageClient) throw new Error("Object Storage credentials are missing");
    const origins = [env.APP_URL, "http://localhost:3000", ...(process.env.CORS_ALLOWED_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean)];
    await storageClient.send(new PutBucketCorsCommand({
      Bucket: env.STORAGE_BUCKET,
      CORSConfiguration: { CORSRules: [{ AllowedOrigins: [...new Set(origins)], AllowedMethods: ["GET", "PUT", "HEAD"], AllowedHeaders: ["*"], ExposeHeaders: ["ETag"], MaxAgeSeconds: 3600 }] }
    }));
    return NextResponse.json({ ok: true, allowedOrigins: [...new Set(origins)] });
  } catch (error) { return errorResponse(error); }
}