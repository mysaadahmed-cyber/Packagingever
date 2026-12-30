import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Package,
  SearchCheck,
  Settings,
} from "lucide-react";
import { getAdminDashboardOverview } from "@/lib/data/queries";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const stats = await getAdminDashboardOverview();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#0F2922]">
            Operations Overview
          </h1>
          <p className="mt-1 text-sm text-[#525753]">
            Manage USA &amp; Canada custom box quotes, catalog products, SEO, and brand identity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/products"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#0F2922] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173B31]"
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            <span>Upload / Manage Products</span>
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#D4CFC5] bg-white px-4 py-2 text-xs font-semibold text-[#0F2922] hover:bg-[#FAFAF8]"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>Brand Settings</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/admin/orders"
          className="rounded-2xl border border-[#E6E3DC] bg-white p-5 transition hover:border-[#B86B26]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B706B]">
              New Quotes
            </span>
            <ClipboardList className="h-4 w-4 text-[#B86B26]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0F2922]">
            {stats.newQuotes}
          </p>
          <p className="mt-1 text-xs text-[#525753]">Awaiting engineering price</p>
        </Link>

        <Link
          href="/admin/orders"
          className="rounded-2xl border border-[#E6E3DC] bg-white p-5 transition hover:border-[#0F2922]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B706B]">
              Active Pipeline
            </span>
            <ClipboardList className="h-4 w-4 text-[#1A7F5A]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0F2922]">
            {stats.activeOrders}
          </p>
          <p className="mt-1 text-xs text-[#525753]">Quoted, Proofing &amp; In Production</p>
        </Link>

        <Link
          href="/admin/products"
          className="rounded-2xl border border-[#E6E3DC] bg-white p-5 transition hover:border-[#0F2922]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B706B]">
              Published Catalog
            </span>
            <Package className="h-4 w-4 text-[#0F2922]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0F2922]">
            {stats.publishedProducts}
          </p>
          <p className="mt-1 text-xs text-[#525753]">
            Across {stats.totalCategories} categories &bull; {stats.publishedPosts} guides
          </p>
        </Link>

        <Link
          href="/admin/seo"
          className="rounded-2xl border border-[#E6E3DC] bg-white p-5 transition hover:border-[#0F2922]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B706B]">
              SEO &amp; AI Health
            </span>
            <SearchCheck className="h-4 w-4 text-[#1A7F5A]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0F2922]">
            {stats.seoScore}/100
          </p>
          <p className="mt-1 text-xs text-[#525753]">
            {stats.seoIssueCount === 0
              ? "All pages optimized"
              : `${stats.seoIssueCount} suggestions • ${stats.totalRedirects} redirects`}
          </p>
        </Link>
      </div>

      {/* Recent Incoming Quotes */}
      <section className="overflow-hidden rounded-2xl border border-[#E6E3DC] bg-white">
        <div className="flex items-center justify-between border-b border-[#EFECE6] px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[#0F2922]">
            Recent Custom Quote Requests &amp; Orders
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#B86B26] hover:underline"
          >
            Open Full CRM <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead className="bg-[#FAFAF8] text-xs uppercase tracking-wider text-[#6B706B]">
              <tr>
                <th className="px-5 py-3 font-semibold">Reference</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Box &amp; Dimensions</th>
                <th className="px-5 py-3 font-semibold">Qty</th>
                <th className="px-5 py-3 font-semibold">Market</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {stats.recentQuotes.map((q) => (
                <tr key={q.id} className="hover:bg-[#FAFAF8]">
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#0F2922]">
                    {q.referenceCode}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#181A18]">{q.customerName}</p>
                    <p className="text-xs text-[#6B706B]">{q.customerEmail}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#0F2922]">{q.productName}</p>
                    <p className="text-xs text-[#525753]">
                      {q.length}&times;{q.width}&times;{q.height} {q.unit} &bull; {q.stockType}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#181A18]">
                    {q.quantity.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-[#525753]">
                    {q.shippingCountry} / {q.currency}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-block rounded-full bg-[#F5EFE6] px-2.5 py-1 text-[11px] font-bold text-[#8F4F16]">
                      {q.status.replace(/_/g, " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
