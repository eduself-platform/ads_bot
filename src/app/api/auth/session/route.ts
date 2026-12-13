import { NextResponse } from "next/server";
import { getCurrentUser, revokeCurrentSession } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user: { id: user.id, profile: user.profile, roles: user.roles.map(x => x.role.key), telegram: user.telegramAccounts[0]?.username } });
}
export async function DELETE() {
  await revokeCurrentSession();
  return NextResponse.json({ ok: true });
}