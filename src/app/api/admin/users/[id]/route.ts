import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    if (!["ACTIVE", "BLOCKED", "DEACTIVATED"].includes(body.status)) return NextResponse.json({ error: "Invalid user status" }, { status: 400 });
    if (id === admin.id) throw new Error("Admin cannot change own status");
    const user = await prisma.user.update({ where: { id }, data: { status: body.status } });
    await prisma.auditLog.create({ data: { actorId: admin.id, action: `USER_${body.status}`, entityType: "User", entityId: id } });
    return NextResponse.json({ user: { id: user.id, status: user.status } });
  } catch (error) { return errorResponse(error); }
}