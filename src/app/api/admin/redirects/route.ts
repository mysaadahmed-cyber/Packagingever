import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { redirects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";
import { redirectInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureDatabaseReady();
  const rows = await db
    .select()
    .from(redirects)
    .orderBy(desc(redirects.createdAt));
  return NextResponse.json({ redirects: rows });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = redirectInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid redirect rule." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const { sourcePath, destinationPath, statusCode } = parsed.data;

  await db
    .insert(redirects)
    .values({ sourcePath, destinationPath, statusCode })
    .onDuplicateKeyUpdate({ set: { destinationPath, statusCode } });

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid redirect ID." }, { status: 400 });
  }

  await ensureDatabaseReady();
  await db.delete(redirects).where(eq(redirects.id, id));
  return NextResponse.json({ ok: true });
}
