import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { categories, productCategories, redirects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";
import { categoryInputSchema, slugify } from "@/lib/validation/schemas";

function categoryBasePath(type: string): string {
  if (type === "INDUSTRY") return "/boxes-by-industry";
  if (type === "MATERIAL") return "/materials";
  return "/boxes-by-style";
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
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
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
      { error: parsed.error.issues[0]?.message || "Invalid category update." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const existingRows = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);
  const existing = existingRows[0];
  if (!existing) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  const data = parsed.data;
  const nextSlug = slugify(data.slug || data.name);

  await db
    .update(categories)
    .set({
      name: data.name,
      slug: nextSlug,
      type: data.type,
      shortDescription: data.shortDescription,
      richContent: data.richContent,
      heroImageUrl: data.heroImageUrl,
      heroImageAlt: data.heroImageAlt,
      showInNav: data.showInNav,
      sortOrder: data.sortOrder,
      faqs: data.faqs,
      aiSummary: data.aiSummary,
      metaTitle: data.metaTitle,
      metaDescription: data.metaDescription,
      canonicalUrl: data.canonicalUrl,
      noIndex: data.noIndex,
    })
    .where(eq(categories.id, id));

  const oldPath = `${categoryBasePath(existing.type)}/${existing.slug}`;
  const newPath = `${categoryBasePath(data.type)}/${nextSlug}`;
  if (oldPath !== newPath) {
    await db
      .insert(redirects)
      .values({ sourcePath: oldPath, destinationPath: newPath, statusCode: 301 })
      .onDuplicateKeyUpdate({ set: { destinationPath: newPath, statusCode: 301 } });
  }

  revalidatePath("/");
  revalidatePath(oldPath);
  revalidatePath(newPath);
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
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
  }

  await ensureDatabaseReady();
  await db.delete(productCategories).where(eq(productCategories.categoryId, id));
  await db.delete(categories).where(eq(categories.id, id));

  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");

  return NextResponse.json({ ok: true });
}
