import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { quotesOrders } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";
import { quoteAdminUpdateSchema } from "@/lib/validation/schemas";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  await ensureDatabaseReady();
  const rows = await db
    .select()
    .from(quotesOrders)
    .where(eq(quotesOrders.id, id))
    .limit(1);

  if (!rows[0]) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order: rows[0] });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = quoteAdminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid order update." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const existingRows = await db
    .select()
    .from(quotesOrders)
    .where(eq(quotesOrders.id, id))
    .limit(1);
  const existing = existingRows[0];
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const data = parsed.data;
  const nextStatus = data.status ?? existing.status;
  const history = [...(existing.statusHistory || [])];

  if (data.status && (data.status !== existing.status || data.statusNote)) {
    history.push({
      status: data.status,
      note:
        data.statusNote?.trim() ||
        `Status updated to ${data.status.replace(/_/g, " ")}.`,
      at: new Date().toISOString(),
      by: session.name,
    });
  } else if (data.statusNote?.trim()) {
    history.push({
      status: existing.status,
      note: data.statusNote.trim(),
      at: new Date().toISOString(),
      by: session.name,
    });
  }

  const unitPrice =
    data.quotedUnitPrice === undefined
      ? existing.quotedUnitPrice
      : data.quotedUnitPrice === null
      ? null
      : data.quotedUnitPrice.toFixed(4);

  const totalPrice =
    data.quotedTotal === undefined
      ? existing.quotedTotal
      : data.quotedTotal === null
      ? null
      : data.quotedTotal.toFixed(2);

  await db
    .update(quotesOrders)
    .set({
      status: nextStatus,
      currency: data.currency ?? existing.currency,
      quotedUnitPrice: unitPrice,
      quotedTotal: totalPrice,
      shippingCarrier: data.shippingCarrier ?? existing.shippingCarrier,
      trackingNumber: data.trackingNumber ?? existing.trackingNumber,
      adminNotes: data.adminNotes ?? existing.adminNotes,
      proofFiles: data.proofFiles ?? existing.proofFiles,
      statusHistory: history,
    })
    .where(eq(quotesOrders.id, id));

  const updated = await db
    .select()
    .from(quotesOrders)
    .where(eq(quotesOrders.id, id))
    .limit(1);

  return NextResponse.json({ ok: true, order: updated[0] });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  await ensureDatabaseReady();
  await db.delete(quotesOrders).where(eq(quotesOrders.id, id));
  return NextResponse.json({ ok: true });
}
