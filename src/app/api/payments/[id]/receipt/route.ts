import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await request.json();
    const payment = await prisma.payment.findFirst({ where: { id, payerUserId: user.id, status: "AWAITING_RECEIPT" } });
    if (!payment) return NextResponse.json({ error: "Payment not found or receipt already submitted" }, { status: 404 });
    const key = String(body.storageKey || "");
    if (!key.startsWith(`users/${user.id}/receipts/`)) throw new Error("Invalid receipt storage key");
    const receipt = await prisma.paymentReceipt.create({ data: { paymentId: id, storageKey: key } });
    await prisma.payment.update({ where: { id }, data: { status: "RECEIPT_SUBMITTED" } });
    return NextResponse.json({ receipt }, { status: 201 });
  } catch (error) { return errorResponse(error); }
}