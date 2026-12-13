import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";
import { jsonSafe } from "@/lib/json-safe";

export async function GET() {
  try {
    await requireAdmin();
    const channels = await prisma.channel.findMany({
      where: { status: "PENDING" },
      include: { owner: { include: { profile: true } }, category: true },
      orderBy: { createdAt: "asc" }, take: 100
    });
    return NextResponse.json(jsonSafe({ channels }));
  } catch (error) { return errorResponse(error); }
}