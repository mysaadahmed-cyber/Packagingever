import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { productCategories, products } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";
import { productInputSchema, slugify } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureDatabaseReady();
  const [allProducts, allLinks] = await Promise.all([
    db.select().from(products).orderBy(desc(products.updatedAt)),
    db.select().from(productCategories),
  ]);

  const catMap = new Map<number, number[]>();
  for (const link of allLinks) {
    const arr = catMap.get(link.productId) || [];
    arr.push(link.categoryId);
    catMap.set(link.productId, arr);
  }

  return NextResponse.json({
    products: allProducts.map((p) => ({
      ...p,
      categoryIds: catMap.get(p.id) || [],
    })),
  });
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

  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product data.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const data = parsed.data;
  const slug = slugify(data.slug || data.name);
  if (!slug) {
    return NextResponse.json({ error: "Unable to generate valid slug." }, { status: 400 });
  }

  const existing = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);
  if (existing.length > 0) {
    return NextResponse.json(
      { error: `A product with slug "${slug}" already exists.` },
      { status: 409 }
    );
  }

  const [result] = await db.insert(products).values({
    name: data.name,
    slug,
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
    metaTitle: data.metaTitle || `${data.name} Wholesale | USA & Canada`,
    metaDescription: data.metaDescription || data.shortDescription.slice(0, 155),
    canonicalUrl: data.canonicalUrl,
    noIndex: data.noIndex,
  });

  const productId = Number(result.insertId);
  for (const catId of data.categoryIds) {
    await db
      .insert(productCategories)
      .values({ productId, categoryId: catId })
      .onDuplicateKeyUpdate({ set: { productId } });
  }

  revalidatePath("/");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");

  return NextResponse.json({ ok: true, id: productId, slug }, { status: 201 });
}
