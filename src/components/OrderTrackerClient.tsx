"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Loader2, PackageSearch, Truck } from "lucide-react";

interface TrackedOrder {
  referenceCode: string;
  status: string;
  currency: string;
  customerName: string;
  companyName: string;
  shippingCountry: string;
  shippingRegion: string;
  productName: string;
  boxStyle: string;
  dimensions: string;
  quantity: number;
  stockType: string;
  printingSide: string;
  finishes: string[];
  quotedUnitPrice: string | null;
  quotedTotal: string | null;
  shippingCarrier: string;
  trackingNumber: string;
  artworkCount: number;
  proofCount: number;
  statusHistory: Array<{ status: string; note: string; at: string }>;
  createdAt: string;
  updatedAt: string;
}

const PIPELINE_STEPS = [
  { key: "NEW_QUOTE", label: "Quote Received" },
  { key: "QUOTED", label: "Price Sent" },
  { key: "APPROVED", label: "Order Approved" },
  { key: "PROOF_SENT", label: "Dieline & 3D Proof" },
  { key: "IN_PRODUCTION", label: "In Production" },
  { key: "QUALITY_CHECK", label: "Quality Check" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
];

export function OrderTrackerClient({
  initialRef = "",
  initialEmail = "",
}: {
  initialRef?: string;
  initialEmail?: string;
}) {
  const [referenceCode, setReferenceCode] = useState(initialRef);
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const runLookup = async (refVal: string, emailVal: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/track-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referenceCode: refVal, email: emailVal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Unable to find a matching quote or order.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Network error while looking up your order.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialRef || !initialEmail) return;
    let cancelled = false;
    fetch("/api/track-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ referenceCode: initialRef, email: initialEmail }),
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setOrder(null);
          setError(data.error || "Unable to find a matching quote or order.");
        } else {
          setOrder(data.order);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Network error while looking up your order.");
      });
    return () => {
      cancelled = true;
    };
  }, [initialRef, initialEmail]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(referenceCode, email);
  };

  const currentIdx = order
    ? PIPELINE_STEPS.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="track-ref" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Quote / Order Reference ID *
            </label>
            <input
              id="track-ref"
              name="referenceCode"
              type="text"
              required
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="e.g., PKG-2026-1001"
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
              className="min-h-[48px] w-full rounded-lg border border-[#D4CFC5] px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
          <div className="sm:col-span-5">
            <label htmlFor="track-email" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Email Address Used on Quote *
            </label>
            <input
              id="track-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@brand.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[48px] w-full rounded-lg border border-[#D4CFC5] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F2922] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173B31] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <PackageSearch className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Track</span>
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {error}
          </p>
        )}
      </form>

      {order && (
        <section
          role="status"
          aria-live="polite"
          className="space-y-6 rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFECE6] pb-5">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B86B26]">
                {order.referenceCode}
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#0F2922]">
                {order.productName}
              </h2>
              <p className="mt-0.5 text-sm text-[#525753]">
                {order.customerName}
                {order.companyName ? ` • ${order.companyName}` : ""} &bull;{" "}
                {order.shippingCountry === "CA" ? "Canada" : "United States"}
                {order.shippingRegion ? ` (${order.shippingRegion})` : ""}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F7F5] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#0F2922]">
              <Clock className="h-3.5 w-3.5 text-[#1A7F5A]" aria-hidden="true" />
              {order.status.replace(/_/g, " ")}
            </span>
          </div>

          {/* Pipeline Progress */}
          {order.status !== "CANCELLED" && (
            <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
              {PIPELINE_STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <li
                    key={step.key}
                    className={`rounded-xl border p-3 text-center text-xs ${
                      done
                        ? "border-[#1A7F5A] bg-[#F2FAF6] font-semibold text-[#0F2922]"
                        : "border-[#E6E3DC] bg-[#FAFAF8] text-[#7A7E7A]"
                    }`}
                  >
                    <CheckCircle2
                      className={`mx-auto mb-1 h-4 w-4 ${
                        done ? "text-[#1A7F5A]" : "text-[#CBC7BE]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{step.label}</span>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Specs & Pricing */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#EFECE6] bg-[#FAFAF8] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8F4F16]">
                Box Specifications
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#525753]">Dimensions:</dt>
                  <dd className="font-semibold text-[#0F2922]">{order.dimensions}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#525753]">Quantity:</dt>
                  <dd className="font-semibold text-[#0F2922]">
                    {order.quantity.toLocaleString()} units
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#525753]">Board Stock:</dt>
                  <dd className="font-medium text-[#181A18]">{order.stockType}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#525753]">Printing:</dt>
                  <dd className="font-medium text-[#181A18]">{order.printingSide}</dd>
                </div>
                {order.finishes.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#525753]">Finishes:</dt>
                    <dd className="text-right font-medium text-[#181A18]">
                      {order.finishes.join(", ")}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="rounded-xl border border-[#EFECE6] bg-[#FAFAF8] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8F4F16]">
                Quote Pricing &amp; Delivery ({order.currency})
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#525753]">Quoted Unit Price:</dt>
                  <dd className="font-semibold text-[#0F2922]">
                    {order.quotedUnitPrice
                      ? `${order.currency === "CAD" ? "C$" : "$"}${Number(order.quotedUnitPrice).toFixed(2)} ${order.currency}`
                      : "Pending Engineering Quote"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#525753]">Total Quote:</dt>
                  <dd className="font-bold text-[#0F2922]">
                    {order.quotedTotal
                      ? `${order.currency === "CAD" ? "C$" : "$"}${Number(order.quotedTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })} ${order.currency}`
                      : "In Review"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#525753]">Uploaded Artwork Files:</dt>
                  <dd className="font-medium text-[#181A18]">{order.artworkCount}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#525753]">Dieline / 3D Proofs:</dt>
                  <dd className="font-medium text-[#181A18]">{order.proofCount}</dd>
                </div>
                {order.trackingNumber && (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-white p-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2922]">
                      <Truck className="h-4 w-4 text-[#B86B26]" aria-hidden="true" />
                      {order.shippingCarrier || "Carrier"}:
                    </span>
                    <span className="font-mono text-xs font-bold text-[#0F2922]">
                      {order.trackingNumber}
                    </span>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* Activity Log */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#525753]">
              Status History
            </h3>
            <ul className="space-y-2.5 border-l-2 border-[#E6E3DC] pl-4">
              {order.statusHistory.map((item, idx) => (
                <li key={idx} className="text-sm">
                  <span className="font-semibold text-[#0F2922]">
                    {item.status.replace(/_/g, " ")}
                  </span>{" "}
                  &mdash; <span className="text-[#424743]">{item.note}</span>
                  <span className="ml-2 text-xs text-[#7A7E7A]">
                    ({new Date(item.at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
