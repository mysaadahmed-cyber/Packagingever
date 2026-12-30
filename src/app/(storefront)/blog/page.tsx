import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublishedBlogPosts, getSiteSettings } from "@/lib/data/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildPageMetadata({
    brandName: settings.brandName,
    domain: settings.domain,
    title: "Packaging Knowledge Center & Printing Guides",
    description:
      "Practical guides on measuring custom boxes, selecting SBS vs. corrugated vs. rigid board, Pantone PMS color matching, and cutting US & Canada shipping costs.",
    path: "/blog",
  });
}

export default async function BlogIndexPage() {
  const posts = await getPublishedBlogPosts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B86B26]">
          Packaging Engineering &amp; Print Resources
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-[#0F2922] sm:text-4xl">
          Packaging Knowledge Center
        </h1>
        <p className="mt-2 text-base text-[#525753]">
          In-depth technical guides crafted for North American founders, brand designers, and
          operations leads.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <article
            key={post.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#E6E3DC] bg-white transition hover:border-[#C7BFA9] hover:shadow-md"
          >
            <Link href={`/blog/${post.slug}`} className="block overflow-hidden">
              <img
                src={post.coverImageUrl}
                alt={post.coverAlt || post.title}
                loading="lazy"
                width={640}
                height={420}
                className="aspect-[3/2] w-full object-cover"
              />
            </Link>
            <div className="flex flex-1 flex-col p-6">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {post.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-[#F5EFE6] px-2 py-0.5 text-[11px] font-semibold text-[#8F4F16]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h2 className="font-display text-xl font-semibold leading-snug text-[#0F2922]">
                <Link href={`/blog/${post.slug}`} className="hover:text-[#B86B26]">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#525753]">
                {post.excerpt}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-[#EFECE6] pt-3 text-xs text-[#6B706B]">
                <span>{post.authorName}</span>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#0F2922] hover:text-[#B86B26]"
                >
                  Read guide <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
