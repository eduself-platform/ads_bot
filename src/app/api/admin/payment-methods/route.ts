import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try { await requireAdmin(); return NextResponse.json({ methods: await prisma.paymentMethod.findMany({ orderBy: { createdAt: "desc" } }) }); }
  catch (error) { return errorResponse(error); }
}
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const label = String(body.label || "").trim();
    if (!label) throw new Error("Payment method label is required");
    const method = await prisma.paymentMethod.create({
      data: { label, maskedAccount: body.maskedAccount ? String(body.maskedAccount) : null, instructions: body.instructions ? String(body.instructions) : null, secretReference: body.secretReference ? String(body.secretReference) : null }
    });
    return NextResponse.json({ method }, { status: 201 });
  } catch (error) { return errorResponse(error); }
}