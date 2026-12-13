import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "adsbot_session";
export const hashToken = (value: string) => createHash("sha256").update(value).digest("hex");

export async function createUserSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await prisma.session.create({ data: { userId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 30 * 86400000) } });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 30 * 86400 });
}

export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findFirst({
    where: { tokenHash: hashToken(token), revokedAt: null, expiresAt: { gt: new Date() } },
    include: { user: { include: { profile: true, roles: { include: { role: true } }, telegramAccounts: true } } }
  });
  if (!session || session.user.status !== "ACTIVE" || session.user.deletedAt) return null;
  return session.user;
}

export async function revokeCurrentSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await prisma.session.updateMany({ where: { tokenHash: hashToken(token), revokedAt: null }, data: { revokedAt: new Date() } });
  store.delete(SESSION_COOKIE);
}

export async function isAdmin(userId: string, telegramId?: bigint) {
  const ids = (process.env.ADMIN_TELEGRAM_IDS || "").split(",").map(x => x.trim()).filter(Boolean);
  if (telegramId && ids.includes(telegramId.toString())) return true;
  return Boolean(await prisma.userRole.findFirst({ where: { userId, role: { key: "admin" } } }));
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!(await isAdmin(user.id, user.telegramAccounts[0]?.telegramUserId))) throw new Error("FORBIDDEN");
  return user;
}

export async function assignRole(userId: string, key: "advertiser" | "publisher" | "admin") {
  const name = key === "admin" ? "Administrator" : key === "publisher" ? "Reklama oluvchi" : "Reklama beruvchi";
  const role = await prisma.role.upsert({ where: { key }, update: {}, create: { key, name } });
  await prisma.userRole.upsert({ where: { userId_roleId: { userId, roleId: role.id } }, update: {}, create: { userId, roleId: role.id } });
}