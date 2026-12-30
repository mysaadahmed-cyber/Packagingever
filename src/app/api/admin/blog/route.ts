import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { blogPosts } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";
import { blogPostInputSchema, slugify } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureDatabaseReady();
  const posts = await db
    .select()
    .from(blogPosts)
    .orderBy(desc(blogPosts.publishedAt));
  return NextResponse.json({ posts });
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

  const parsed = blogPostInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid article data." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const data = parsed.data;
  const slug = slugify(data.slug || data.title);

  const existing = await db
    .select({ id: blogPosts.id })
    .from(blogPosts)
    .where(eq(blogPosts.slug, slug))
    .limit(1);
  if (existing.length > 0) {
    return NextResponse.json(
      { error: `Article slug "${slug}" already exists.` },
      { status: 409 }
    );
  }

  const [result] = await db.insert(blogPosts).values({
    title: data.title,
    slug,
    excerpt: data.excerpt,
    content: data.content,
    coverImageUrl: data.coverImageUrl,
    coverAlt: data.coverAlt,
    authorName: data.authorName,
    tags: data.tags,
    faqs: data.faqs,
    status: data.status,
    metaTitle: data.metaTitle || data.title,
    metaDescription: data.metaDescription || data.excerpt.slice(0, 155),
    canonicalUrl: data.canonicalUrl,
  });

  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");

  return NextResponse.json(
    { ok: true, id: Number(result.insertId), slug },
    { status: 201 }
  );
}
