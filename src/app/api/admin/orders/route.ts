import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { quotesOrders, type QuoteOrderStatus } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureDatabaseReady();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") as QuoteOrderStatus | null;

  const rows = status
    ? await db
        .select()
        .from(quotesOrders)
        .where(eq(quotesOrders.status, status))
        .orderBy(desc(quotesOrders.createdAt))
    : await db.select().from(quotesOrders).orderBy(desc(quotesOrders.createdAt));

  return NextResponse.json({ orders: rows });
}
