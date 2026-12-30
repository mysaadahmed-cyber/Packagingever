import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { getBlogPostBySlug, getSiteSettings } from "@/lib/data/queries";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { checkAndApplyRedirect } from "@/lib/seo/redirects";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, post] = await Promise.all([
    getSiteSettings(),
    getBlogPostBySlug(slug),
  ]);
  if (!post) return { title: "Guide Not Found" };

  return buildPageMetadata({
    brandName: settings.brandName,
    domain: settings.domain,
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    path: `/blog/${post.slug}`,
    canonicalUrl: post.canonicalUrl,
    imageUrl: post.coverImageUrl,
    type: "article",
  });
}

function renderMarkdownBlocks(markdown: string) {
  const blocks = markdown.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return blocks.map((block, idx) => {
    if (block.startsWith("### ")) {
      return (
        <h3 key={idx} className="mt-8 font-display text-xl font-semibold text-[#0F2922]">
          {block.slice(4)}
        </h3>
      );
    }
    if (block.startsWith("## ")) {
      return (
        <h2 key={idx} className="mt-10 font-display text-2xl font-semibold text-[#0F2922]">
          {block.slice(3)}
        </h2>
      );
    }
    const lines = block.split("\n");
    if (lines.every((l) => /^(-|\d+\.)\s+/.test(l.trim()))) {
      const ordered = /^\d+\./.test(lines[0].trim());
      const ListTag = ordered ? "ol" : "ul";
      return (
        <ListTag
          key={idx}
          className={`my-4 space-y-2 pl-6 text-base leading-relaxed text-[#383D39] ${
            ordered ? "list-decimal" : "list-disc"
          }`}
        >
          {lines.map((line, i) => {
            const cleaned = line.trim().replace(/^(-|\d+\.)\s+/, "");
            const parts = cleaned.split(/(\*\*[^*]+\*\*)/g);
            return (
              <li key={i}>
                {parts.map((part, pIdx) =>
                  part.startsWith("**") && part.endsWith("**") ? (
                    <strong key={pIdx} className="font-semibold text-[#0F2922]">
                      {part.slice(2, -2)}
                    </strong>
                  ) : (
                    part
                  )
                )}
              </li>
            );
          })}
        </ListTag>
      );
    }
    const parts = block.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={idx} className="my-4 text-base leading-relaxed text-[#383D39]">
        {parts.map((part, pIdx) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={pIdx} className="font-semibold text-[#0F2922]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            part
          )
        )}
      </p>
    );
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, post] = await Promise.all([
    getSiteSettings(),
    getBlogPostBySlug(slug),
  ]);

  if (!post) {
    await checkAndApplyRedirect(`/blog/${slug}`);
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbJsonLd(settings.domain, [
          { name: "Home", path: "/" },
          { name: "Packaging Guides", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      <JsonLd
        data={buildArticleJsonLd({
          domain: settings.domain,
          brandName: settings.brandName,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          coverImageUrl: post.coverImageUrl,
          authorName: post.authorName,
          publishedAt: post.publishedAt,
          updatedAt: post.updatedAt,
        })}
      />
      <JsonLd data={buildFaqJsonLd(post.faqs)} />

      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-[#6B706B]">
        <Link href="/" className="hover:text-[#0F2922]">
          Home
        </Link>
        <span>/</span>
        <Link href="/blog" className="hover:text-[#0F2922]">
          Packaging Guides
        </Link>
        <span>/</span>
        <span className="truncate font-semibold text-[#0F2922]">{post.title}</span>
      </nav>

      <header className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-[#F5EFE6] px-2.5 py-1 text-xs font-semibold text-[#8F4F16]"
            >
              {tag}
            </span>
          ))}
        </div>
        <h1 className="font-display text-3xl font-semibold leading-tight text-[#0F2922] sm:text-4xl">
          {post.title}
        </h1>
        <p className="text-lg text-[#525753]">{post.excerpt}</p>
        <p className="text-xs font-medium text-[#6B706B]">
          By {post.authorName} &bull; Published{" "}
          {new Date(post.publishedAt).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </header>

      <div className="my-8 overflow-hidden rounded-3xl border border-[#E6E3DC]">
        <img
          src={post.coverImageUrl}
          alt={post.coverAlt || post.title}
          fetchPriority="high"
          width={960}
          height={640}
          className="aspect-[16/10] w-full object-cover"
        />
      </div>

      <div className="rounded-2xl border border-[#E6E3DC] bg-white p-6 sm:p-10">
        {renderMarkdownBlocks(post.content)}
      </div>

      <div className="mt-12">
        <FaqAccordion faqs={post.faqs} heading="Related Questions" />
      </div>

      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#0F2922] p-7 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-semibold">
            Need help sizing your custom box?
          </h2>
          <p className="mt-1 text-sm text-[#D7D2C6]">
            Request a quote in USD or CAD and get a free engineered dieline from our packaging team.
          </p>
        </div>
        <Link
          href="/quote"
          className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-[#C87A2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B06921]"
        >
          <span>Request Free Quote</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
