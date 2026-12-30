import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { productCategories, products, redirects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";
import { productInputSchema, slugify } from "@/lib/validation/schemas";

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
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  await ensureDatabaseReady();
  const rows = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!rows[0]) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const links = await db
    .select({ categoryId: productCategories.categoryId })
    .from(productCategories)
    .where(eq(productCategories.productId, id));

  return NextResponse.json({
    product: { ...rows[0], categoryIds: links.map((l) => l.categoryId) },
  });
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
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product update." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const existingRows = await db.select().from(products).where(eq(products.id, id)).limit(1);
  const existing = existingRows[0];
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const data = parsed.data;
  const nextSlug = slugify(data.slug || data.name);

  await db
    .update(products)
    .set({
      name: data.name,
      slug: nextSlug,
      sku: data.sku,
      shortDescription: data.shortDescription,
      longDescription: data.longDescription,
      images: data.images,
      minOrderQty: data.minOrderQty,
      turnaroundDays: data.turnaroundDays,
      availableStocks: data.availableStocks,
      availablePrinting: data.availablePrinting,
      availableFinishes: data.availableFinishes,
      specTable: data.specTable,
      faqs: data.faqs,
      aiKeyFacts: data.aiKeyFacts,
      featured: data.featured,
      status: data.status,
      metaTitle: data.metaTitle,
      metaDescription: data.metaDescription,
      canonicalUrl: data.canonicalUrl,
      noIndex: data.noIndex,
    })
    .where(eq(products.id, id));

  // Preserve SEO equity with automatic 301 redirect if slug changed
  if (existing.slug !== nextSlug) {
    await db
      .insert(redirects)
      .values({
        sourcePath: `/products/${existing.slug}`,
        destinationPath: `/products/${nextSlug}`,
        statusCode: 301,
      })
      .onDuplicateKeyUpdate({
        set: { destinationPath: `/products/${nextSlug}`, statusCode: 301 },
      });
  }

  await db.delete(productCategories).where(eq(productCategories.productId, id));
  for (const catId of data.categoryIds) {
    await db
      .insert(productCategories)
      .values({ productId: id, categoryId: catId })
      .onDuplicateKeyUpdate({ set: { productId: id } });
  }

  revalidatePath("/");
  revalidatePath(`/products/${existing.slug}`);
  revalidatePath(`/products/${nextSlug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");

  return NextResponse.json({ ok: true, id, slug: nextSlug });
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
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  await ensureDatabaseReady();
  await db.delete(productCategories).where(eq(productCategories.productId, id));
  await db.delete(products).where(eq(products.id, id));

  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");

  return NextResponse.json({ ok: true });
}
