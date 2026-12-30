import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { blogPosts, redirects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";
import { blogPostInputSchema, slugify } from "@/lib/validation/schemas";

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
    return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = blogPostInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid article update." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const existingRows = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.id, id))
    .limit(1);
  const existing = existingRows[0];
  if (!existing) {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }

  const data = parsed.data;
  const nextSlug = slugify(data.slug || data.title);

  await db
    .update(blogPosts)
    .set({
      title: data.title,
      slug: nextSlug,
      excerpt: data.excerpt,
      content: data.content,
      coverImageUrl: data.coverImageUrl,
      coverAlt: data.coverAlt,
      authorName: data.authorName,
      tags: data.tags,
      faqs: data.faqs,
      status: data.status,
      metaTitle: data.metaTitle,
      metaDescription: data.metaDescription,
      canonicalUrl: data.canonicalUrl,
    })
    .where(eq(blogPosts.id, id));

  if (existing.slug !== nextSlug) {
    await db
      .insert(redirects)
      .values({
        sourcePath: `/blog/${existing.slug}`,
        destinationPath: `/blog/${nextSlug}`,
        statusCode: 301,
      })
      .onDuplicateKeyUpdate({
        set: { destinationPath: `/blog/${nextSlug}`, statusCode: 301 },
      });
  }

  revalidatePath("/blog");
  revalidatePath(`/blog/${existing.slug}`);
  revalidatePath(`/blog/${nextSlug}`);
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
    return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });
  }

  await ensureDatabaseReady();
  await db.delete(blogPosts).where(eq(blogPosts.id, id));

  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");

  return NextResponse.json({ ok: true });
}
