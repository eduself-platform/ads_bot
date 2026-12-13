import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createDownloadUrl } from "@/lib/storage";
import { errorResponse } from "@/lib/http";

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const receipt = await prisma.paymentReceipt.findFirst({ where: { paymentId: id }, orderBy: { submittedAt: "desc" } });
    if (!receipt) return NextResponse.json({ error: "Receipt not found" }, { status: 404 });
    return NextResponse.json({ url: await createDownloadUrl(receipt.storageKey) });
  } catch (error) { return errorResponse(error); }
}