import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assignRole, requireUser } from "@/lib/auth";
import { errorResponse, requireString } from "@/lib/http";
import { jsonSafe } from "@/lib/json-safe";

export async function GET() {
  try {
    const user = await requireUser();
    const admin = await prisma.userRole.findFirst({ where: { userId: user.id, role: { key: "admin" } } });
    const ads = await prisma.advertisement.findMany({
      where: admin ? {} : { advertiserId: user.id },
      include: { category: true, package: true, media: true, payments: true, _count: { select: { offers: true, placements: true } } },
      orderBy: { createdAt: "desc" }, take: 100
    });
    return NextResponse.json(jsonSafe({ ads }));
  } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const profile = user.profile;
    if (!profile?.phoneNumber || profile.latitude === null || profile.latitude === undefined) {
      return NextResponse.json({ error: "Profilni to'ldiring: telefon raqam va lokatsiya talab qilinadi." }, { status: 422 });
    }
    const body = await request.json();
    const title = requireString(body.title, "title", 150);
    const defaultCategory = typeof body.categoryId === "string" ? null : await prisma.advertisementCategory.findUnique({ where: { slug: "umumiy" } });
    const categoryId = typeof body.categoryId === "string" ? body.categoryId : defaultCategory?.id;
    const budgetValue = Number(body.budget);
    if (!Number.isFinite(budgetValue) || budgetValue <= 0) throw new Error("Budjet musbat qiymat bo'lishi kerak");
    const buttons = Array.isArray(body.buttons) ? body.buttons.slice(0, 10).map((b: Record<string, unknown>) => ({
      label: String(b.label || "Batafsil").slice(0, 40), url: String(b.url || ""), rowIndex: Number(b.rowIndex || 0)
    })) : [];
    for (const button of buttons) {
      if (!/^https?:\/\//i.test(button.url)) throw new Error("Button URL must use http or https");
    }
    const ad = await prisma.advertisement.create({
      data: {
        advertiserId: user.id, title,
        caption: typeof body.caption === "string" ? body.caption.slice(0, 1024) : null,
        targetUrl: typeof body.targetUrl === "string" ? body.targetUrl : null,
        categoryId,
        packageId: typeof body.packageId === "string" ? body.packageId : undefined,
        budget: String(budgetValue),
        status: "DRAFT", buttons: buttons.length ? { create: buttons } : undefined
      }
    });
    await assignRole(user.id, "advertiser");
    return NextResponse.json({ ad }, { status: 201 });
  } catch (error) { return errorResponse(error); }
}