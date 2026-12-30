import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Layers, PackageCheck, ShieldCheck } from "lucide-react";
import { CustomQuoteForm } from "@/components/CustomQuoteForm";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { getProductBySlug, getSiteSettings } from "@/lib/data/queries";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProductJsonLd,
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
  const [settings, data] = await Promise.all([
    getSiteSettings(),
    getProductBySlug(slug),
  ]);
  if (!data) return { title: "Product Not Found" };

  const { product } = data;
  return buildPageMetadata({
    brandName: settings.brandName,
    domain: settings.domain,
    title: product.metaTitle || product.name,
    description: product.metaDescription || product.shortDescription,
    path: `/products/${product.slug}`,
    canonicalUrl: product.canonicalUrl,
    imageUrl: product.images[0]?.url,
    noIndex: product.noIndex,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, data] = await Promise.all([
    getSiteSettings(),
    getProductBySlug(slug),
  ]);

  if (!data) {
    await checkAndApplyRedirect(`/products/${slug}`);
    notFound();
  }

  const { product, categories: prodCats, related } = data;
  const primaryImg = product.images[0] || {
    url: "/images/hero-packaging.jpg",
    alt: product.name,
  };
  const paragraphs = product.longDescription
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbJsonLd(settings.domain, [
          { name: "Home", path: "/" },
          { name: product.name, path: `/products/${product.slug}` },
        ])}
      />
      <JsonLd
        data={buildProductJsonLd({
          domain: settings.domain,
          brandName: settings.brandName,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          description: product.shortDescription,
          images: product.images,
          availableStocks: product.availableStocks,
          minOrderQty: product.minOrderQty,
          turnaroundDays: product.turnaroundDays,
        })}
      />
      <JsonLd data={buildFaqJsonLd(product.faqs)} />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#6B706B]">
        <Link href="/" className="hover:text-[#0F2922]">
          Home
        </Link>
        {prodCats[0] && (
          <>
            <span aria-hidden="true">/</span>
            <Link
              href={`${
                prodCats[0].type === "INDUSTRY"
                  ? "/boxes-by-industry"
                  : prodCats[0].type === "MATERIAL"
                  ? "/materials"
                  : "/boxes-by-style"
              }/${prodCats[0].slug}`}
              className="hover:text-[#0F2922]"
            >
              {prodCats[0].name}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[#0F2922]">{product.name}</span>
      </nav>

      {/* Main Split: Gallery + Embedded Product Quote Builder */}
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-[#E6E3DC] bg-[#F5EFE6]">
            <img
              src={primaryImg.url}
              alt={primaryImg.alt || product.name}
              fetchPriority="high"
              width={800}
              height={600}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {product.images.slice(1).map((img, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-xl border border-[#E6E3DC] bg-[#F5EFE6]"
                >
                  <img
                    src={img.url}
                    alt={img.alt || `${product.name} detail ${i + 2}`}
                    loading="lazy"
                    width={320}
                    height={240}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Product Headline & Quick Manufacturing Facts */}
          <div className="space-y-4 rounded-2xl border border-[#E6E3DC] bg-white p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#8F4F16]">
              <span>SKU: {product.sku}</span>
              <span aria-hidden="true">&bull;</span>
              <span>100% Custom Sizing</span>
            </div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0F2922] sm:text-4xl">
              {product.name}
            </h1>
            <p className="text-base leading-relaxed text-[#4A504B]">
              {product.shortDescription}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="flex items-center gap-2 rounded-lg bg-[#FAFAF8] p-3">
                <PackageCheck className="h-4 w-4 text-[#B86B26]" aria-hidden="true" />
                <div>
                  <span className="block font-semibold text-[#0F2922]">
                    MOQ {product.minOrderQty} Units
                  </span>
                  <span className="text-[#6B706B]">Wholesale volume breaks</span>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-[#FAFAF8] p-3">
                <Clock className="h-4 w-4 text-[#B86B26]" aria-hidden="true" />
                <div>
                  <span className="block font-semibold text-[#0F2922]">
                    {product.turnaroundDays}
                  </span>
                  <span className="text-[#6B706B]">Free US &amp; Canada shipping</span>
                </div>
              </div>
            </div>

            {product.aiKeyFacts && product.aiKeyFacts.length > 0 && (
              <div className="rounded-xl border border-[#DFD7C8] bg-[#F5EFE6]/80 p-4">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-[#8F4F16]">
                  Key Product Specifications
                </h2>
                <ul className="mt-2.5 space-y-1.5 text-sm text-[#242925]">
                  {product.aiKeyFacts.map((fact, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#1A7F5A]"
                        aria-hidden="true"
                      />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Right: Product-Specific Custom Quote Builder */}
        <div className="lg:sticky lg:top-28 lg:col-span-6">
          <CustomQuoteForm
            defaultProductId={product.id}
            defaultProductName={product.name}
            defaultBoxStyle={product.name}
            stockOptions={product.availableStocks}
            printingOptions={product.availablePrinting}
            finishOptions={product.availableFinishes}
            heading={`Get a Quote for ${product.name}`}
          />
        </div>
      </div>

      {/* Specification Table + Long Description */}
      <section className="mt-16 grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-display text-2xl font-semibold text-[#0F2922]">
            Technical Specifications
          </h2>
          <div className="overflow-hidden rounded-2xl border border-[#E6E3DC] bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <tbody className="divide-y divide-[#EFECE6]">
                {product.specTable.map((row, idx) => (
                  <tr key={idx}>
                    <th className="w-1/3 bg-[#FAFAF8] px-5 py-3.5 font-semibold text-[#0F2922]">
                      {row.label}
                    </th>
                    <td className="px-5 py-3.5 text-[#424743]">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-display text-2xl font-semibold text-[#0F2922]">
            About {product.name}
          </h2>
          {paragraphs.map((p, idx) => (
            <p key={idx} className="text-sm leading-relaxed text-[#424743]">
              {p}
            </p>
          ))}

          <div className="rounded-2xl border border-[#E6E3DC] bg-white p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0F2922]">
              <Layers className="h-4 w-4 text-[#B86B26]" aria-hidden="true" />
              Available Finishes &amp; Coatings
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.availableFinishes.map((fin) => (
                <span
                  key={fin}
                  className="rounded-md bg-[#F5EFE6] px-2.5 py-1 text-xs font-medium text-[#0F2922]"
                >
                  {fin}
                </span>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-[#525753]">
              <ShieldCheck className="h-4 w-4 text-[#1A7F5A]" aria-hidden="true" />
              Free structural dieline &amp; 3D digital proof included on every order.
            </p>
          </div>
        </div>
      </section>

      {/* Product FAQs */}
      <div className="mt-16 max-w-4xl">
        <FaqAccordion faqs={product.faqs} heading={`${product.name} FAQs`} />
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-[#E6E3DC] pt-12">
          <h2 className="mb-6 font-display text-2xl font-semibold text-[#0F2922]">
            Related Custom Packaging Styles
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
