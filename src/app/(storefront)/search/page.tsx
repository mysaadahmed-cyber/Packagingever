import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getSiteSettings, searchCatalog } from "@/lib/data/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, settings] = await Promise.all([searchParams, getSiteSettings()]);
  return buildPageMetadata({
    brandName: settings.brandName,
    domain: settings.domain,
    title: q ? `Search Results for "${q}"` : "Search Custom Packaging Catalog",
    description: "Search custom boxes, packaging styles, materials, and guides.",
    path: "/search",
    noIndex: true,
  });
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const results = await searchCatalog(q);
  const total =
    results.products.length + results.categories.length + results.posts.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-semibold text-[#0F2922]">
          {q ? `Search results for “${q}”` : "Search Custom Packaging"}
        </h1>
        <p className="mt-2 text-sm text-[#525753]">
          {q
            ? `Found ${total} matching custom box ${total === 1 ? "solution" : "solutions"} and guides.`
            : "Enter a keyword such as mailer, rigid, skincare, kraft, or bakery."}
        </p>

        <search className="mt-4 block">
          <form action="/search" method="GET" className="flex gap-2">
            <label htmlFor="page-search" className="visually-hidden">
              Search catalog
            </label>
            <input
              id="page-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Search custom boxes, styles, materials..."
              className="min-h-[48px] flex-1 rounded-xl border border-[#D4CFC5] bg-white px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="min-h-[48px] rounded-xl bg-[#0F2922] px-6 text-sm font-semibold text-white hover:bg-[#173B31]"
            >
              Search
            </button>
          </form>
        </search>
      </div>

      {results.categories.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 font-display text-xl font-semibold text-[#0F2922]">
            Matching Collections
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {results.categories.map((cat) => {
              const base =
                cat.type === "INDUSTRY"
                  ? "/boxes-by-industry"
                  : cat.type === "MATERIAL"
                  ? "/materials"
                  : "/boxes-by-style";
              return (
                <Link
                  key={cat.id}
                  href={`${base}/${cat.slug}`}
                  className="rounded-xl border border-[#E6E3DC] bg-white p-4 hover:border-[#0F2922]"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B86B26]">
                    {cat.type.replace("_", " ")}
                  </span>
                  <h3 className="mt-1 font-display text-base font-semibold text-[#0F2922]">
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#525753]">
                    {cat.shortDescription}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {results.products.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 font-display text-xl font-semibold text-[#0F2922]">
            Custom Packaging Products
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {results.posts.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 font-display text-xl font-semibold text-[#0F2922]">
            Packaging Guides
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {results.posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="rounded-xl border border-[#E6E3DC] bg-white p-5 hover:border-[#0F2922]"
              >
                <h3 className="font-display text-lg font-semibold text-[#0F2922]">
                  {post.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#525753]">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {q && total === 0 && (
        <div className="rounded-2xl border border-[#E6E3DC] bg-white p-8 text-center">
          <p className="text-sm text-[#525753]">
            Didn&apos;t see your exact box type? We manufacture 100% bespoke packaging structures.
          </p>
          <Link
            href="/quote"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#B86B26] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9A571C]"
          >
            Request a Bespoke Box Quote
          </Link>
        </div>
      )}
    </div>
  );
}
