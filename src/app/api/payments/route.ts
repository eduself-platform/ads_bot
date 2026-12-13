import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireUser();
    const payments = await prisma.payment.findMany({ where: { payerUserId: user.id }, include: { advertisement: { select: { id: true, title: true } }, method: true, receipts: true }, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ payments });
  } catch (error) { return errorResponse(error); }
}