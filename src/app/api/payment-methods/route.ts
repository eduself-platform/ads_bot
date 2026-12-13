import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    await requireUser();
    const methods = await prisma.paymentMethod.findMany({ where: { isActive: true }, select: { id: true, label: true, maskedAccount: true, instructions: true }, orderBy: { createdAt: "asc" } });
    return NextResponse.json({ methods });
  } catch (error) { return errorResponse(error); }
}