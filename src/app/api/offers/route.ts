import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { jsonSafe } from "@/lib/json-safe";

export async function GET() {
  try {
    const user = await requireUser();
    const offers = await prisma.advertisementOffer.findMany({
      where: { publisherId: user.id },
      include: { channel: true, advertisement: { select: { id: true, title: true, caption: true, targetUrl: true } } },
      orderBy: { createdAt: "desc" }, take: 100
    });
    return NextResponse.json(jsonSafe({ offers }));
  } catch (error) { return errorResponse(error); }
}