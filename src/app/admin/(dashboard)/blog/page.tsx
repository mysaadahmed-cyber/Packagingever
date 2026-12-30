import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { blogPosts } from "@/db/schema";
import { BlogManager } from "@/components/admin/BlogManager";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  await ensureDatabaseReady();
  const posts = await db
    .select()
    .from(blogPosts)
    .orderBy(desc(blogPosts.publishedAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#0F2922]">
          Packaging Guides &amp; Content SEO
        </h1>
        <p className="mt-1 text-sm text-[#525753]">
          Publish educational articles targeting long-tail custom packaging keywords and AI search
          citations.
        </p>
      </div>
      <BlogManager initialPosts={posts} />
    </div>
  );
}
