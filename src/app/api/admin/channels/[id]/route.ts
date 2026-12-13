import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";
import { jsonSafe } from "@/lib/json-safe";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const status = body.action === "approve" ? "APPROVED" : body.action === "block" ? "BLOCKED" : body.action === "reject" ? "REJECTED" : null;
    if (!status) return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    const channel = await prisma.channel.update({ where: { id }, data: { status, verifiedAt: status === "APPROVED" ? new Date() : null, ...(typeof body.categoryId === "string" ? { categoryId: body.categoryId } : {}) } });
    await prisma.auditLog.create({ data: { actorId: admin.id, action: `CHANNEL_${status}`, entityType: "Channel", entityId: id } });
    return NextResponse.json(jsonSafe({ channel }));
  } catch (error) { return errorResponse(error); }
}