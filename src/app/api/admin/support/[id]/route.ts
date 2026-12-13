import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const status = ["UNREAD", "UNDER_REVIEW", "RESOLVED", "CLOSED"].includes(body.status) ? body.status : undefined;
    const reply = typeof body.reply === "string" ? body.reply.trim() : "";
    const ticket = await prisma.$transaction(async tx => {
      const current = await tx.supportTicket.findUnique({ where: { id } });
      if (!current) throw new Error("Ticket not found");
      if (reply) await tx.supportMessage.create({ data: { ticketId: id, senderUserId: admin.id, body: reply.slice(0, 5000) } });
      const updated = await tx.supportTicket.update({ where: { id }, data: { ...(status ? { status } : {}), ...(status === "CLOSED" || status === "RESOLVED" ? { closedAt: new Date() } : {}), assignedAdminId: admin.id } });
      await tx.auditLog.create({ data: { actorId: admin.id, action: "SUPPORT_TICKET_UPDATED", entityType: "SupportTicket", entityId: id, after: { status, replied: Boolean(reply) } } });
      return updated;
    });
    return NextResponse.json({ ticket });
  } catch (error) { return errorResponse(error); }
}