import { CheckCircle2, Clock, FileCheck2, Truck } from "lucide-react";
import { CustomQuoteForm } from "@/components/CustomQuoteForm";
import { getProductBySlug, getSiteSettings } from "@/lib/data/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildPageMetadata({
    brandName: settings.brandName,
    domain: settings.domain,
    title: "Request a Custom Packaging Quote (USA & Canada)",
    description:
      "Get a fast, transparent USD or CAD wholesale quote for 100% custom-sized boxes. Upload your artwork or logo for a free structural dieline and 3D proof.",
    path: "/quote",
  });
}

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const { product: productSlug } = await searchParams;
  const matched = productSlug ? await getProductBySlug(productSlug) : null;
  const prod = matched?.product;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B86B26]">
            100% Custom Engineered Packaging
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0F2922] sm:text-4xl">
            Request Your Custom Box Quote
          </h1>
          <p className="text-base leading-relaxed text-[#4A504B]">
            Because every box we produce is cut specifically to your product footprint, pricing
            depends on your exact dimensions, board stock, finishes, and run volume. Submit your
            specs to receive a clear <strong>USD or CAD</strong> quote within 2 business hours.
          </p>

          <ul className="space-y-4 rounded-2xl border border-[#E6E3DC] bg-white p-6 text-sm text-[#2F332F]">
            <li className="flex items-start gap-3">
              <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-[#B86B26]" aria-hidden="true" />
              <div>
                <strong className="block text-[#0F2922]">Free Structural Dieline &amp; 3D Proof</strong>
                <span className="text-xs text-[#525753]">
                  Don&apos;t have final print files yet? Attach your logo or rough sketch and our
                  design desk will set up your press-ready dieline free.
                </span>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#B86B26]" aria-hidden="true" />
              <div>
                <strong className="block text-[#0F2922]">6–10 Business Day Turnaround</strong>
                <span className="text-xs text-[#525753]">
                  Fast production once you approve your digital proof, with rush options available.
                </span>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#B86B26]" aria-hidden="true" />
              <div>
                <strong className="block text-[#0F2922]">Free Shipping Across USA &amp; Canada</strong>
                <span className="text-xs text-[#525753]">
                  Delivered directly to your US or Canadian warehouse, fulfillment center, or office.
                </span>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1A7F5A]" aria-hidden="true" />
              <div>
                <strong className="block text-[#0F2922]">Zero Hidden Die or Plate Charges</strong>
                <span className="text-xs text-[#525753]">
                  Your unit quote includes tooling, printing plates, and standard North American
                  delivery.
                </span>
              </div>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7">
          <CustomQuoteForm
            defaultProductId={prod?.id ?? null}
            defaultProductName={prod?.name ?? "Custom Packaging Box"}
            defaultBoxStyle={prod?.name ?? "Custom Mailer Boxes"}
            stockOptions={prod?.availableStocks}
            printingOptions={prod?.availablePrinting}
            finishOptions={prod?.availableFinishes}
            heading={prod ? `Custom Quote: ${prod.name}` : "Custom Box Specifications"}
          />
        </div>
      </div>
    </div>
  );
}
