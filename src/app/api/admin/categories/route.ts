import { asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { categories } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";
import { categoryInputSchema, slugify } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureDatabaseReady();
  const rows = await db
    .select()
    .from(categories)
    .orderBy(asc(categories.type), asc(categories.sortOrder), asc(categories.name));
  return NextResponse.json({ categories: rows });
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

  const parsed = categoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category data." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const data = parsed.data;
  const slug = slugify(data.slug || data.name);

  const existing = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  if (existing.length > 0) {
    return NextResponse.json(
      { error: `Category slug "${slug}" already exists.` },
      { status: 409 }
    );
  }

  const [result] = await db.insert(categories).values({
    name: data.name,
    slug,
    type: data.type,
    shortDescription: data.shortDescription,
    richContent: data.richContent,
    heroImageUrl: data.heroImageUrl,
    heroImageAlt: data.heroImageAlt,
    showInNav: data.showInNav,
    sortOrder: data.sortOrder,
    faqs: data.faqs,
    aiSummary: data.aiSummary || data.shortDescription,
    metaTitle: data.metaTitle || `${data.name} Wholesale | USA & Canada`,
    metaDescription: data.metaDescription || data.shortDescription.slice(0, 155),
    canonicalUrl: data.canonicalUrl,
    noIndex: data.noIndex,
  });

  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");

  return NextResponse.json(
    { ok: true, id: Number(result.insertId), slug },
    { status: 201 }
  );
}
