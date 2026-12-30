import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { blogPosts, categories, products } from "@/db/schema";
import { getSiteSettings } from "@/lib/data/queries";
import { generateLlmsFullTxt } from "@/lib/seo/llms";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureDatabaseReady();
  const [settings, allCats, allProds, allPosts] = await Promise.all([
    getSiteSettings(),
    db.select().from(categories),
    db.select().from(products).where(eq(products.status, "PUBLISHED")),
    db.select().from(blogPosts).where(eq(blogPosts.status, "PUBLISHED")),
  ]);

  const markdown = generateLlmsFullTxt({
    settings,
    categories: allCats,
    products: allProds,
    posts: allPosts,
  });

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
