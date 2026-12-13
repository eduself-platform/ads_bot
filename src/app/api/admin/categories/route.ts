import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const name = String(body.name || "").trim();
    const type = body.type === "channel" ? "channel" : "advertisement";
    if (!name || name.length > 80) throw new Error("Category name is required");
    const slug = String(body.slug || name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    const category = type === "channel"
      ? await prisma.channelCategory.create({ data: { name, slug } })
      : await prisma.advertisementCategory.create({ data: { name, slug } });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) { return errorResponse(error); }
}