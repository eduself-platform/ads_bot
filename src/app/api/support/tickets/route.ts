import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireUser();
    const tickets = await prisma.supportTicket.findMany({ where: { userId: user.id }, include: { category: true, messages: { orderBy: { createdAt: "asc" } } }, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ tickets });
  } catch (error) { return errorResponse(error); }
}
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    if (!subject || !message) throw new Error("Murojaat mavzusi va xabari majburiy");
    const ticket = await prisma.supportTicket.create({ data: { userId: user.id, subject: subject.slice(0, 180), messages: { create: { senderUserId: user.id, body: message.slice(0, 5000) } } }, include: { messages: true } });
    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) { return errorResponse(error); }
}