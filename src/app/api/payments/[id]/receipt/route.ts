import { after, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";
import { runMarketplaceWorker } from "@/lib/worker";
import { storageClient } from "@/lib/storage";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { env } from "@/lib/env";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await request.json();
    const payment = await prisma.payment.findFirst({ where: { id, payerUserId: user.id, status: { in: ["AWAITING_RECEIPT", "REJECTED"] } } });
    if (!payment) return NextResponse.json({ error: "Payment not found or receipt already submitted" }, { status: 404 });
    const key = String(body.storageKey || "");
    if (!key.startsWith(`users/${user.id}/receipts/`)) throw new Error("Invalid receipt storage key");
    if (!storageClient) throw new Error("Object storage is not configured");
    const head = await storageClient.send(new HeadObjectCommand({ Bucket: env.STORAGE_BUCKET, Key: key }));
    if (!head.ContentLength || head.ContentLength > 15 * 1024 * 1024) throw new Error("Receipt file is empty or too large");
    const receipt = await prisma.paymentReceipt.create({ data: { paymentId: id, storageKey: key } });
    await prisma.payment.update({ where: { id }, data: { status: "RECEIPT_SUBMITTED" } });
    after(async () => { await runMarketplaceWorker(); });
    return NextResponse.json({ receipt }, { status: 201 });
  } catch (error) { return errorResponse(error); }
}