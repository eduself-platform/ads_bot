import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export async function GET() {
  try {
    const [advertisementCategories, channelCategories, packages] = await Promise.all([
      prisma.advertisementCategory.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
      prisma.channelCategory.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
      prisma.advertisementPackage.findMany({ where: { isActive: true }, include: { channelCategories: { include: { channelCategory: true } } }, orderBy: { price: "asc" } })
    ]);
    return NextResponse.json({ advertisementCategories, channelCategories, packages });
  } catch (error) { return errorResponse(error); }
}