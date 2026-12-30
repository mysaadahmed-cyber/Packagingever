import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { quotesOrders } from "@/db/schema";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const trackSchema = z.object({
  referenceCode: z.string().trim().min(5).max(40),
  email: z.string().trim().email().max(190),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`track:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many tracking requests. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter both your Quote/Order ID (e.g. PKG-2026-1001) and email address." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const rows = await db
    .select()
    .from(quotesOrders)
    .where(
      and(
        eq(quotesOrders.referenceCode, parsed.data.referenceCode.toUpperCase()),
        eq(quotesOrders.customerEmail, parsed.data.email.toLowerCase())
      )
    )
    .limit(1);

  const order = rows[0];
  if (!order) {
    return NextResponse.json(
      { error: "No quote or order matched that Reference ID and email address." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    order: {
      referenceCode: order.referenceCode,
      status: order.status,
      currency: order.currency,
      customerName: order.customerName,
      companyName: order.companyName,
      shippingCountry: order.shippingCountry,
      shippingRegion: order.shippingRegion,
      productName: order.productName,
      boxStyle: order.boxStyle,
      dimensions: `${order.length} × ${order.width} × ${order.height} ${order.unit}`,
      quantity: order.quantity,
      stockType: order.stockType,
      printingSide: order.printingSide,
      finishes: order.finishes,
      quotedUnitPrice: order.quotedUnitPrice,
      quotedTotal: order.quotedTotal,
      shippingCarrier: order.shippingCarrier,
      trackingNumber: order.trackingNumber,
      artworkCount: order.artworkFiles.length,
      proofCount: order.proofFiles.length,
      statusHistory: order.statusHistory,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    },
  });
}
