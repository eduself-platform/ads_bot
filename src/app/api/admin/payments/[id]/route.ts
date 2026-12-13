import { after, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { reviewPayment } from "@/lib/marketplace";
import { errorResponse } from "@/lib/http";
import { runMarketplaceWorker } from "@/lib/worker";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    if (!["confirm", "reject"].includes(body.action)) return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    const payment = await reviewPayment(id, admin.id, body.action, typeof body.note === "string" ? body.note : undefined);
    after(async () => { await runMarketplaceWorker(); });
    return NextResponse.json({ payment });
  } catch (error) { return errorResponse(error); }
}