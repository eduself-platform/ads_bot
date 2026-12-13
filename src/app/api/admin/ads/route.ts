import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    const ads = await prisma.advertisement.findMany({
      where: { status: "PENDING_REVIEW" },
      include: { advertiser: { include: { profile: true } }, category: true, media: true, buttons: true },
      orderBy: { submittedAt: "asc" }, take: 100
    });
    return NextResponse.json({ ads });
  } catch (error) { return errorResponse(error); }
}