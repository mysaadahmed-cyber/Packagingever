import crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { quotesOrders } from "@/db/schema";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { quoteSubmitSchema } from "@/lib/validation/schemas";

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const rand = crypto.randomInt(1000, 9999);
  const suffix = crypto.randomBytes(1).toString("hex").toUpperCase();
  return `PKG-${year}-${rand}${suffix}`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`quote:${ip}`, 12, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many quote requests from this connection. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid quote request body." }, { status: 400 });
  }

  const parsed = quoteSubmitSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || "Please review the highlighted quote fields.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.websiteHoneypot) {
    // Silently accept spam bots without writing to database
    return NextResponse.json(
      { ok: true, referenceCode: generateReferenceCode() },
      { status: 201 }
    );
  }

  await ensureDatabaseReady();
  const referenceCode = generateReferenceCode();
  const nowIso = new Date().toISOString();

  await db.insert(quotesOrders).values({
    referenceCode,
    status: "NEW_QUOTE",
    currency: data.currency,
    customerName: data.customerName,
    customerEmail: data.customerEmail.toLowerCase(),
    customerPhone: data.customerPhone,
    companyName: data.companyName,
    shippingCountry: data.shippingCountry,
    shippingRegion: data.shippingRegion,
    productId: data.productId ?? null,
    productName: data.productName,
    boxStyle: data.boxStyle,
    length: data.length.toFixed(2),
    width: data.width.toFixed(2),
    height: data.height.toFixed(2),
    unit: data.unit,
    quantity: data.quantity,
    stockType: data.stockType,
    printingSide: data.printingSide,
    finishes: data.finishes,
    projectNotes: data.projectNotes,
    artworkFiles: data.artworkFiles,
    proofFiles: [],
    quotedUnitPrice: null,
    quotedTotal: null,
    shippingCarrier: "",
    trackingNumber: "",
    adminNotes: "",
    statusHistory: [
      {
        status: "NEW_QUOTE",
        note: `Custom quote received (${data.length} × ${data.width} × ${data.height} ${data.unit}, ${data.quantity.toLocaleString()} units, ${data.shippingCountry}/${data.currency}).`,
        at: nowIso,
      },
    ],
  });

  return NextResponse.json(
    {
      ok: true,
      referenceCode,
      message: "Your custom packaging quote request has been received.",
    },
    { status: 201 }
  );
}
