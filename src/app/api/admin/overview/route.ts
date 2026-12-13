import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    const [users, channels, ads, pendingAds, pendingPayments, publishedPlacements, recentAudit] = await Promise.all([
      prisma.user.count(), prisma.channel.count(), prisma.advertisement.count(),
      prisma.advertisement.count({ where: { status: "PENDING_REVIEW" } }),
      prisma.payment.count({ where: { status: "RECEIPT_SUBMITTED" } }),
      prisma.advertisementPlacement.count({ where: { status: "PUBLISHED" } }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 10 })
    ]);
    return NextResponse.json({ users, channels, ads, pendingAds, pendingPayments, publishedPlacements, recentAudit });
  } catch (error) { return errorResponse(error); }
}