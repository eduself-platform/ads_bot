import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { acceptOffer, rejectOffer } from "@/lib/marketplace";
import { errorResponse } from "@/lib/http";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await request.json();
    if (body.action === "accept") return NextResponse.json({ placement: await acceptOffer(id, user.id) }, { status: 201 });
    if (body.action === "reject") { await rejectOffer(id, user.id); return NextResponse.json({ ok: true }); }
    return NextResponse.json({ error: "action must be accept or reject" }, { status: 400 });
  } catch (error) { return errorResponse(error); }
}