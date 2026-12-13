import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    const payments = await prisma.payment.findMany({
      where: { status: "RECEIPT_SUBMITTED" },
      include: { payer: { include: { profile: true } }, advertisement: true, receipts: true, method: true },
      orderBy: { createdAt: "asc" }, take: 100
    });
    return NextResponse.json({ payments });
  } catch (error) { return errorResponse(error); }
}