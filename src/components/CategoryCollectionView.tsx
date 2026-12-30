import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { CustomQuoteForm } from "./CustomQuoteForm";
import { FaqAccordion } from "./FaqAccordion";
import { JsonLd } from "./JsonLd";
import { ProductCard } from "./ProductCard";
import type { FaqItem, ProductImage } from "@/db/schema";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";

interface CategoryCollectionViewProps {
  domain: string;
  sectionLabel: string;
  sectionPath: string;
  category: {
    id: number;
    name: string;
    slug: string;
    shortDescription: string;
    richContent: string;
    heroImageUrl: string;
    heroImageAlt: string;
    faqs: FaqItem[];
    aiSummary: string;
  };
  products: Array<{
    id: number;
    name: string;
    slug: string;
    shortDescription: string;
    images: ProductImage[];
    minOrderQty: number;
    turnaroundDays: string;
    availableStocks: string[];
    availableFinishes: string[];
  }>;
}

export function CategoryCollectionView({
  domain,
  sectionLabel,
  sectionPath,
  category,
  products,
}: CategoryCollectionViewProps) {
  const paragraphs = category.richContent
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbJsonLd(domain, [
          { name: "Home", path: "/" },
          { name: sectionLabel, path: sectionPath },
          { name: category.name, path: `${sectionPath}/${category.slug}` },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(category.faqs)} />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-[#6B706B]">
        <Link href="/" className="hover:text-[#0F2922]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span>{sectionLabel}</span>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[#0F2922]">{category.name}</span>
      </nav>

      {/* Collection Hero */}
      <section className="grid items-center gap-8 rounded-3xl border border-[#E6E3DC] bg-white p-6 sm:p-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B86B26]">
            {sectionLabel} &bull; USA &amp; Canada Wholesale
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0F2922] sm:text-4xl lg:text-5xl">
            {category.name}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#525753]">
            {category.shortDescription}
          </p>
          <div className="flex flex-wrap gap-3 pt-2 text-xs font-medium text-[#0F2922]">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F5EFE6] px-3 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1A7F5A]" aria-hidden="true" />
              100% Custom Dimensions (L &times; W &times; H)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F5EFE6] px-3 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1A7F5A]" aria-hidden="true" />
              MOQ from 100 Units
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F5EFE6] px-3 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1A7F5A]" aria-hidden="true" />
              Free Shipping to USA &amp; Canada
            </span>
          </div>
          <div className="pt-2">
            <a
              href="#category-quote"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0F2922] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173B31]"
            >
              <span>Request Custom Quote</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="lg:col-span-5">
          <img
            src={category.heroImageUrl}
            alt={category.heroImageAlt || category.name}
            fetchPriority="high"
            width={640}
            height={480}
            className="aspect-[4/3] w-full rounded-2xl object-cover shadow-md"
          />
        </div>
      </section>

      {/* Products Grid */}
      <section className="mt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0F2922] sm:text-3xl">
              Custom {category.name} Styles
            </h2>
            <p className="mt-1 text-sm text-[#525753]">
              Every style below is manufactured to your exact measurements—no standard size limits.
            </p>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6B706B]">
            {products.length} Custom {products.length === 1 ? "Style" : "Styles"}
          </span>
        </div>

        {products.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E6E3DC] bg-white p-8 text-center">
            <p className="text-sm text-[#525753]">
              Need a bespoke structure in {category.name}? Use the custom quote form below and our
              engineers will prepare your exact dieline.
            </p>
          </div>
        )}
      </section>

      {/* AI- & SEO-Friendly Specification Comparison Table */}
      {products.length > 0 && (
        <section className="mt-16 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#0F2922]">
            {category.name} Specification Matrix
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-[#E6E3DC] bg-white">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="bg-[#F5EFE6] text-xs uppercase tracking-wider text-[#0F2922]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Custom Box Style</th>
                  <th className="px-5 py-3.5 font-semibold">Board Options</th>
                  <th className="px-5 py-3.5 font-semibold">Minimum Order</th>
                  <th className="px-5 py-3.5 font-semibold">Turnaround</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-5 py-3.5 font-semibold text-[#0F2922]">
                      <Link href={`/products/${p.slug}`} className="hover:text-[#B86B26]">
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-[#525753]">
                      {p.availableStocks.slice(0, 2).join(", ")}
                    </td>
                    <td className="px-5 py-3.5 text-[#181A18]">{p.minOrderQty} units</td>
                    <td className="px-5 py-3.5 text-[#525753]">{p.turnaroundDays}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Editorial Guide + Quote Form */}
      <section id="category-quote" className="mt-16 grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#0F2922] sm:text-3xl">
              Why Brands Across the USA &amp; Canada Choose Custom {category.name}
            </h2>
            {paragraphs.map((para, idx) => (
              <p key={idx} className="text-sm leading-relaxed text-[#424743]">
                {para}
              </p>
            ))}
          </div>

          {category.aiSummary && (
            <aside className="rounded-2xl border border-[#DFD7C8] bg-[#F5EFE6] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#8F4F16]">
                Quick Manufacturing Summary
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#2F332F]">
                {category.aiSummary}
              </p>
            </aside>
          )}

          <FaqAccordion faqs={category.faqs} heading={`${category.name} FAQs`} />
        </div>

        <div className="lg:col-span-6">
          <CustomQuoteForm
            defaultProductName={category.name}
            defaultBoxStyle={category.name}
            heading={`Quote Your Custom ${category.name}`}
          />
        </div>
      </section>
    </div>
  );
}
