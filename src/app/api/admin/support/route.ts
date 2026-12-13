import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    const tickets = await prisma.supportTicket.findMany({ include: { user: { include: { profile: true, telegramAccounts: { select: { username: true } } } }, messages: { orderBy: { createdAt: "asc" } }, category: true }, orderBy: { createdAt: "desc" }, take: 100 });
    return NextResponse.json({ tickets });
  } catch (error) { return errorResponse(error); }
}