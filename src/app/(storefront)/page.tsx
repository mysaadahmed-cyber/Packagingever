import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  PackageCheck,
  Printer,
  Ruler,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { CustomQuoteForm } from "@/components/CustomQuoteForm";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import {
  getFeaturedProducts,
  getNavigationData,
  getPublishedBlogPosts,
} from "@/lib/data/queries";
import { buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

const HOMEPAGE_FAQS = [
  {
    question: "Do you carry standard stock box sizes, or is every box custom-sized?",
    answer:
      "Every box we manufacture is 100% custom-engineered to your exact Length × Width × Height measurements in inches, cm, or mm. That eliminates wasted shipping void fill and lowers UPS, FedEx, and Canada Post dimensional weight costs.",
  },
  {
    question: "How does your quote-first ordering process work?",
    answer:
      "Submit your custom dimensions, preferred box style, board stock, quantity, and optional logo/artwork. Our North American packaging desk sends a tailored USD or CAD quote within 2 business hours. Once approved, we prepare a free structural dieline and 3D proof before production begins.",
  },
  {
    question: "Do you ship across both the United States and Canada?",
    answer:
      "Yes! We serve brands across all 50 US states and all Canadian provinces, quoting directly in USD or CAD with free standard shipping and zero hidden die or plate setup charges.",
  },
  {
    question: "What is your minimum order quantity (MOQ) and production turnaround?",
    answer:
      "Minimum orders start at just 100 custom boxes per design. Standard production takes 6–10 business days after digital proof approval, with rush production options available for tight product launches.",
  },
];

export async function generateMetadata() {
  const { settings } = await getNavigationData();
  return buildPageMetadata({
    brandName: settings.brandName,
    domain: settings.domain,
    title: "Custom Printed Packaging & Wholesale Boxes (USA & Canada)",
    description:
      "100% custom-sized packaging boxes for USA & Canada brands. Mailer boxes, rigid luxury boxes, folding cartons, and eco kraft boxes with free dieline proofs & free shipping.",
    path: "/",
    imageUrl: settings.ogImageUrl,
  });
}

export default async function HomePage() {
  const [{ settings, industries, boxStyles, materials }, featuredProducts, latestPosts] =
    await Promise.all([
      getNavigationData(),
      getFeaturedProducts(6),
      getPublishedBlogPosts(3),
    ]);

  return (
    <div>
      <JsonLd data={buildFaqJsonLd(HOMEPAGE_FAQS)} />

      {/* Editorial Hero + Embedded Custom Quote Builder */}
      <section className="border-b border-[#E6E3DC] bg-gradient-to-b from-[#F5EFE6]/70 via-[#FAFAF8] to-[#FAFAF8]">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8">
          {/* Left Editorial Showcase */}
          <div className="space-y-6 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B86B26]">
              Custom Packaging Manufacturer &bull; USA &amp; Canada
            </p>
            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#0F2922] sm:text-5xl">
              Custom-sized packaging built to your exact product dimensions.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#4A504B]">
              No generic stock boxes. Tell us your exact Length &times; Width &times; Height,
              board material, and finish—our packaging engineers deliver a transparent{" "}
              <strong className="text-[#0F2922]">USD or CAD</strong> quote, free structural
              dieline, and fast delivery across North America.
            </p>

            {/* Key Value Pillars */}
            <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E6E3DC] bg-white p-3.5">
                <p className="text-xs font-semibold text-[#0F2922]">{settings.minOrderText}</p>
                <p className="mt-0.5 text-[11px] text-[#6B706B]">Low wholesale MOQ</p>
              </div>
              <div className="rounded-xl border border-[#E6E3DC] bg-white p-3.5">
                <p className="text-xs font-semibold text-[#0F2922]">{settings.turnaroundText}</p>
                <p className="mt-0.5 text-[11px] text-[#6B706B]">After proof approval</p>
              </div>
              <div className="col-span-2 rounded-xl border border-[#E6E3DC] bg-white p-3.5 sm:col-span-1">
                <p className="text-xs font-semibold text-[#0F2922]">$0 Die &amp; Plate Fees</p>
                <p className="mt-0.5 text-[11px] text-[#6B706B]">Free US &amp; CA shipping</p>
              </div>
            </div>

            {/* Primary LCP Hero Studio Photograph */}
            <div className="overflow-hidden rounded-2xl border border-[#DFD8CA] bg-[#EDE6DA] shadow-md">
              <img
                src="/images/hero-packaging.jpg"
                alt="Curated collection of custom printed forest green rigid box, corrugated kraft mailer box, cream cosmetic carton, and slide drawer box"
                fetchPriority="high"
                width={960}
                height={720}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          {/* Right Instant Quote-First Configurator */}
          <div className="lg:col-span-6">
            <CustomQuoteForm
              compact
              heading="Get Your Custom Box Quote"
              defaultBoxStyle="Custom Mailer Boxes"
            />
          </div>
        </div>
      </section>

      {/* North America Capability Trust Bar */}
      <section className="border-b border-[#E6E3DC] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-7 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="flex items-start gap-3">
            <Ruler className="mt-0.5 h-5 w-5 shrink-0 text-[#B86B26]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-[#0F2922]">100% Custom Dimensions</h2>
              <p className="text-xs text-[#525753]">Precision die-cut to exact L &times; W &times; H tolerances</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#B86B26]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-[#0F2922]">Free Dielines &amp; 3D Proofs</h2>
              <p className="text-xs text-[#525753]">Pre-press artwork check before a single box prints</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#B86B26]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-[#0F2922]">Free USA &amp; Canada Shipping</h2>
              <p className="text-xs text-[#525753]">Transparent USD &amp; CAD wholesale pricing</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#B86B26]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-[#0F2922]">FSC &amp; Soy-Ink Quality</h2>
              <p className="text-xs text-[#525753]">Recyclable North American paperboard &amp; PMS inks</p>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Box Style */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B86B26]">
              Engineered Structures
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#0F2922]">
              Explore Boxes by Style
            </h2>
          </div>
          <Link
            href="/quote"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2922] hover:text-[#B86B26]"
          >
            <span>Need a custom die-cut style? Request Quote</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {boxStyles.map((style) => (
            <Link
              key={style.id}
              href={`/boxes-by-style/${style.slug}`}
              className="group overflow-hidden rounded-2xl border border-[#E6E3DC] bg-white transition hover:-translate-y-0.5 hover:border-[#C7BFA9] hover:shadow-md"
            >
              <div className="overflow-hidden bg-[#F5EFE6]">
                <img
                  src={style.heroImageUrl}
                  alt={style.name}
                  loading="lazy"
                  width={480}
                  height={360}
                  className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-4">
                <h3 className="font-display text-base font-semibold text-[#0F2922] group-hover:text-[#B86B26]">
                  {style.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#525753]">
                  {style.shortDescription}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Custom Packaging Products */}
      <section className="border-y border-[#E6E3DC] bg-[#F5EFE6]/55 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B86B26]">
                Most Requested by US &amp; Canadian Brands
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#0F2922]">
                Featured Custom Packaging Solutions
              </h2>
            </div>
            <Link
              href="/quote"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0F2922] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#173B31]"
            >
              <span>Start a Custom Quote</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Browse by Industry */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B86B26]">
            Industry-Specific Engineering
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#0F2922]">
            Packaging Tailored to Your Industry
          </h2>
          <p className="mt-2 text-sm text-[#525753]">
            From FDA-compliant food cartons and cosmetic bottle stabilizers to crush-proof
            e-commerce mailers, choose solutions built for your category.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((ind) => (
            <Link
              key={ind.id}
              href={`/boxes-by-industry/${ind.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-[#E6E3DC] bg-white p-5 transition hover:border-[#0F2922] hover:shadow-sm"
            >
              <div>
                <h3 className="font-display text-lg font-semibold text-[#0F2922] group-hover:text-[#B86B26]">
                  {ind.name}
                </h3>
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#525753]">
                  {ind.shortDescription}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0F2922] group-hover:text-[#B86B26]">
                Explore solutions <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Materials, Printing & Finishes Capabilities */}
      <section className="bg-[#0F2922] py-16 text-[#F5EFE6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#D8944F]">
              Print &amp; Finishing Capabilities
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-white">
              Board Stocks, Offset Printing &amp; Luxury Finishes
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <Layers className="mb-3 h-6 w-6 text-[#D8944F]" aria-hidden="true" />
              <h3 className="font-display text-xl font-semibold text-white">Board Stocks</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D7D2C6]">
                {materials.map((m) => (
                  <li key={m.id}>
                    <Link href={`/materials/${m.slug}`} className="flex items-center gap-2 hover:text-white">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                      <span>{m.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <Printer className="mb-3 h-6 w-6 text-[#D8944F]" aria-hidden="true" />
              <h3 className="font-display text-xl font-semibold text-white">Printing Precision</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D7D2C6]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                  <span>200-LPI Offset Lithography (CMYK &amp; PMS)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                  <span>Full Inside &amp; Outside Brand Printing</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                  <span>Short-Run Digital &amp; High-Volume Flexo</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                  <span>Opaque White Ink on Natural Kraft</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <Sparkles className="mb-3 h-6 w-6 text-[#D8944F]" aria-hidden="true" />
              <h3 className="font-display text-xl font-semibold text-white">Tactile Finishes</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D7D2C6]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                  <span>Soft-Touch Velvet, Matte &amp; Gloss Lamination</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                  <span>Hot Metallic Foil (Gold, Silver, Copper, Rose)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                  <span>Raised Spot UV, Embossing &amp; Blind Debossing</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                  <span>Clear PET Windows &amp; Custom EVA/Paper Inserts</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Quote-First Workflow */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B86B26]">
            Simple, Transparent Process
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#0F2922]">
            From Custom Quote to Your Doorstep in 4 Steps
          </h2>
        </div>

        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: "01",
              title: "Submit Exact Specs",
              desc: "Share your custom L × W × H dimensions, stock, quantity, and optional logo for a tailored USD or CAD quote.",
            },
            {
              step: "02",
              title: "Free Dieline & 3D Proof",
              desc: "Once you approve pricing, our engineers prepare your press-ready dieline and 3D digital mockup free of charge.",
            },
            {
              step: "03",
              title: "Precision Production",
              desc: "Your boxes are offset/digitally printed, finished, die-cut, and quality-inspected in 6–10 business days.",
            },
            {
              step: "04",
              title: "Tracked US & CA Delivery",
              desc: "Shipped flat (or assembled for rigid boxes) directly to your warehouse or fulfillment center with live order tracking.",
            },
          ].map((item) => (
            <li
              key={item.step}
              className="rounded-2xl border border-[#E6E3DC] bg-white p-6"
            >
              <span className="font-mono text-xs font-bold tracking-widest text-[#B86B26]">
                STEP {item.step}
              </span>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#0F2922]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#525753]">{item.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Latest Packaging Knowledge Center */}
      {latestPosts.length > 0 && (
        <section className="border-t border-[#E6E3DC] bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B86B26]">
                  Packaging Knowledge Center
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-[#0F2922]">
                  Sizing, Material &amp; Printing Guides
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F2922] hover:text-[#B86B26]"
              >
                <span>View all guides</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {latestPosts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E6E3DC] bg-[#FAFAF8] transition hover:border-[#C7BFA9]"
                >
                  <Link href={`/blog/${post.slug}`} className="block overflow-hidden">
                    <img
                      src={post.coverImageUrl}
                      alt={post.coverAlt || post.title}
                      loading="lazy"
                      width={480}
                      height={320}
                      className="aspect-[3/2] w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-semibold leading-snug text-[#0F2922]">
                      <Link href={`/blog/${post.slug}`} className="hover:text-[#B86B26]">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm text-[#525753]">
                      {post.excerpt}
                    </p>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0F2922] hover:text-[#B86B26]"
                    >
                      Read guide <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ + Final CTA */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <FaqAccordion faqs={HOMEPAGE_FAQS} heading="Custom Packaging FAQs (USA & Canada)" />

        <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#0F2922] p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              Ready to price your custom boxes?
            </h2>
            <p className="mt-2 text-sm text-[#D7D2C6]">
              Send us your dimensions and target quantity—receive a clear USD or CAD quote with
              free dieline design and zero hidden setup fees.
            </p>
          </div>
          <Link
            href="/quote"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-[#C87A2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#B06921]"
          >
            <PackageCheck className="h-4 w-4" aria-hidden="true" />
            <span>Request Free Quote</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
