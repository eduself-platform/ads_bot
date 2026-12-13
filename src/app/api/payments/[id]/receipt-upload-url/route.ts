import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createUploadUrl } from "@/lib/storage";
import { errorResponse } from "@/lib/http";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await request.json();
    const payment = await prisma.payment.findFirst({ where: { id, payerUserId: user.id, status: { in: ["AWAITING_RECEIPT", "REJECTED"] } } });
    if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    const mime = String(body.contentType || "");
    const size = Number(body.size || 0);
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(mime)) return NextResponse.json({ error: "Unsupported receipt format" }, { status: 415 });
    if (size <= 0 || size > 15 * 1024 * 1024) return NextResponse.json({ error: "Receipt size must be up to 15 MB" }, { status: 413 });
    const ext = mime === "application/pdf" ? "pdf" : mime.split("/")[1].replace("jpeg", "jpg");
    const key = `users/${user.id}/receipts/${id}/${randomUUID()}.${ext}`;
    return NextResponse.json({ uploadUrl: await createUploadUrl(key, mime), storageKey: key, headers: { "Content-Type": mime } });
  } catch (error) { return errorResponse(error); }
}