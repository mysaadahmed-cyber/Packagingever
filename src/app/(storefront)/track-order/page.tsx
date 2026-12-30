import { OrderTrackerClient } from "@/components/OrderTrackerClient";
import { getSiteSettings } from "@/lib/data/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildPageMetadata({
    brandName: settings.brandName,
    domain: settings.domain,
    title: "Track Your Custom Packaging Quote or Order",
    description:
      "Check live quote pricing, dieline proof status, production stage, and US/Canada shipping tracking using your Reference ID.",
    path: "/track-order",
  });
}

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; email?: string }>;
}) {
  const { ref, email } = await searchParams;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B86B26]">
          Live Production Portal
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-[#0F2922] sm:text-4xl">
          Track Your Quote or Custom Box Order
        </h1>
        <p className="mt-2 text-sm text-[#525753]">
          Enter your Quote Reference ID and email address to view your custom pricing in USD or
          CAD, dieline proofing progress, and UPS/FedEx/Canada Post tracking updates.
        </p>
      </div>

      <OrderTrackerClient initialRef={ref || ""} initialEmail={email || ""} />
    </div>
  );
}
