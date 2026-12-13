import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkStorageConnection, storageClient } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const checks = {
    database: "not_checked",
    objectStorage: "not_checked"
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = "ok";
  } catch {
    checks.database = "error";
  }

  if (!storageClient) {
    checks.objectStorage = "not_configured";
  } else {
    try {
      await checkStorageConnection();
      checks.objectStorage = "ok";
    } catch {
      checks.objectStorage = "error";
    }
  }

  const healthy =
    checks.database === "ok" && checks.objectStorage === "ok";

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      checks,
      timestamp: new Date().toISOString()
    },
    { status: healthy ? 200 : 503 }
  );
}