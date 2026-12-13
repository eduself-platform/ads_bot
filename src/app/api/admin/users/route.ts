import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.user.findMany({ include: { profile: true, telegramAccounts: true, roles: { include: { role: true } } }, orderBy: { createdAt: "desc" }, take: 200 });
    return NextResponse.json({ users: users.map(u => ({ id: u.id, status: u.status, createdAt: u.createdAt, profile: u.profile, telegram: u.telegramAccounts[0]?.username, roles: u.roles.map(r => r.role.key) })) });
  } catch (error) { return errorResponse(error); }
}