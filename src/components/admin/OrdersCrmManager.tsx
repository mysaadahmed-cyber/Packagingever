"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileUp,
  Loader2,
  Save,
  Trash2,
} from "lucide-react";
import type { AttachmentRef, QuoteOrderStatus, StatusHistoryEntry } from "@/db/schema";

export interface AdminOrderRecord {
  id: number;
  referenceCode: string;
  status: QuoteOrderStatus;
  currency: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string;
  shippingCountry: string;
  shippingRegion: string;
  productName: string;
  boxStyle: string;
  length: string;
  width: string;
  height: string;
  unit: string;
  quantity: number;
  stockType: string;
  printingSide: string;
  finishes: string[];
  projectNotes: string;
  artworkFiles: AttachmentRef[];
  proofFiles: AttachmentRef[];
  quotedUnitPrice: string | null;
  quotedTotal: string | null;
  shippingCarrier: string;
  trackingNumber: string;
  adminNotes: string;
  statusHistory: StatusHistoryEntry[];
  createdAt: string | Date;
}

const STATUSES: QuoteOrderStatus[] = [
  "NEW_QUOTE",
  "QUOTED",
  "APPROVED",
  "PROOF_SENT",
  "IN_PRODUCTION",
  "QUALITY_CHECK",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function OrdersCrmManager({
  initialOrders,
}: {
  initialOrders: AdminOrderRecord[];
}) {
  const [orders, setOrders] = useState<AdminOrderRecord[]>(initialOrders);
  const [filter, setFilter] = useState<string>("ALL");
  const [selectedId, setSelectedId] = useState<number | null>(
    initialOrders[0]?.id ?? null
  );

  const selected = orders.find((o) => o.id === selectedId) || null;

  const [status, setStatus] = useState<QuoteOrderStatus>(selected?.status || "NEW_QUOTE");
  const [currency, setCurrency] = useState<"USD" | "CAD">(
    selected?.currency === "CAD" ? "CAD" : "USD"
  );
  const [unitPrice, setUnitPrice] = useState(selected?.quotedUnitPrice || "");
  const [totalPrice, setTotalPrice] = useState(selected?.quotedTotal || "");
  const [carrier, setCarrier] = useState(selected?.shippingCarrier || "");
  const [tracking, setTracking] = useState(selected?.trackingNumber || "");
  const [adminNotes, setAdminNotes] = useState(selected?.adminNotes || "");
  const [statusNote, setStatusNote] = useState("");
  const [proofFiles, setProofFiles] = useState<AttachmentRef[]>(selected?.proofFiles || []);
  const [saving, setSaving] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);

  const selectOrder = (order: AdminOrderRecord) => {
    setSelectedId(order.id);
    setStatus(order.status);
    setCurrency(order.currency === "CAD" ? "CAD" : "USD");
    setUnitPrice(order.quotedUnitPrice || "");
    setTotalPrice(order.quotedTotal || "");
    setCarrier(order.shippingCarrier || "");
    setTracking(order.trackingNumber || "");
    setAdminNotes(order.adminNotes || "");
    setStatusNote("");
    setProofFiles(order.proofFiles || []);
    setFeedback("");
  };

  const handleUnitPriceChange = (val: string) => {
    setUnitPrice(val);
    const num = Number(val);
    if (selected && Number.isFinite(num) && num >= 0 && val.trim() !== "") {
      setTotalPrice((num * selected.quantity).toFixed(2));
    }
  };

  const handleUploadProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProof(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("visibility", "PRIVATE");
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        setProofFiles((prev) => [
          ...prev,
          {
            mediaId: data.mediaId,
            filename: data.filename,
            mimeType: data.mimeType,
            sizeBytes: data.sizeBytes,
            uploadedAt: data.uploadedAt,
          },
        ]);
      } else {
        setFeedback(data.error || "Proof upload failed.");
      }
    } finally {
      setUploadingProof(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setFeedback("");

    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          currency,
          quotedUnitPrice: unitPrice.trim() ? Number(unitPrice) : null,
          quotedTotal: totalPrice.trim() ? Number(totalPrice) : null,
          shippingCarrier: carrier,
          trackingNumber: tracking,
          adminNotes,
          statusNote,
          proofFiles,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Failed to update quote/order.");
      } else {
        setOrders((prev) =>
          prev.map((o) => (o.id === selected.id ? data.order : o))
        );
        setStatusNote("");
        setFeedback("Quote / Order saved and customer tracking updated.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this quote/order record permanently?")) return;
    const res = await fetch(`/api/admin/orders/${id}`, { method: "DELETE" });
    if (res.ok) {
      const remaining = orders.filter((o) => o.id !== id);
      setOrders(remaining);
      if (remaining[0]) {
        selectOrder(remaining[0]);
      } else {
        setSelectedId(null);
      }
    }
  };

  const copyQuoteMessage = async () => {
    if (!selected) return;
    const sym = currency === "CAD" ? "C$" : "$";
    const msg = [
      `Hi ${selected.customerName},`,
      `Here is your custom packaging quote (${selected.referenceCode}):`,
      `• Box: ${selected.productName} (${selected.length} × ${selected.width} × ${selected.height} ${selected.unit})`,
      `• Stock & Print: ${selected.stockType} | ${selected.printingSide}`,
      `• Quantity: ${selected.quantity.toLocaleString()} units`,
      unitPrice ? `• Unit Price: ${sym}${Number(unitPrice).toFixed(2)} ${currency}` : "",
      totalPrice ? `• Total (Free ${selected.shippingCountry === "CA" ? "Canada" : "USA"} Shipping): ${sym}${Number(totalPrice).toFixed(2)} ${currency}` : "",
      `• Free structural dieline & 3D digital proof included.`,
      `Track live status anytime using Reference ID ${selected.referenceCode}.`,
    ]
      .filter(Boolean)
      .join("\n");
    await navigator.clipboard.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const filtered =
    filter === "ALL" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      {/* Status Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {["ALL", ...STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              filter === st
                ? "bg-[#0F2922] text-white"
                : "border border-[#D4CFC5] bg-white text-[#525753] hover:border-[#0F2922]"
            }`}
          >
            {st.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-2.5 lg:col-span-5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E3DC] bg-white p-6 text-sm text-[#525753]">
              No quotes or orders in this stage yet.
            </div>
          ) : (
            filtered.map((order) => {
              const active = order.id === selectedId;
              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => selectOrder(order)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-[#0F2922] bg-white shadow-md ring-1 ring-[#0F2922]"
                      : "border-[#E6E3DC] bg-white hover:border-[#B8B4AA]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#B86B26]">
                      {order.referenceCode}
                    </span>
                    <span className="rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-[10px] font-bold text-[#0F2922]">
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-[#0F2922]">{order.customerName}</p>
                  <p className="text-xs text-[#525753]">
                    {order.productName} &bull; {order.length}&times;{order.width}&times;{order.height}{" "}
                    {order.unit} &bull; {order.quantity.toLocaleString()} qty
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[#6B706B]">
                    {order.shippingCountry} ({order.currency})
                    {order.quotedTotal ? ` • Total: ${order.quotedTotal} ${order.currency}` : ""}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Right CRM Detail Form */}
        <div className="lg:col-span-7">
          {selected ? (
            <form
              onSubmit={handleSave}
              className="space-y-5 rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFECE6] pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-[#B86B26]">
                    {selected.referenceCode}
                  </span>
                  <h2 className="font-display text-2xl font-semibold text-[#0F2922]">
                    {selected.productName}
                  </h2>
                  <p className="text-xs text-[#525753]">
                    {selected.customerName} ({selected.customerEmail})
                    {selected.customerPhone ? ` • ${selected.customerPhone}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={copyQuoteMessage}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CFC5] px-3 py-1.5 text-xs font-semibold text-[#0F2922] hover:bg-[#FAFAF8]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#1A7F5A]" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? "Copied!" : "Copy Quote Text"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(selected.id)}
                    aria-label="Delete record"
                    className="inline-flex items-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Spec Summary */}
              <div className="grid gap-3 rounded-xl bg-[#FAFAF8] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[#6B706B]">Dimensions:</span>{" "}
                  <strong className="text-[#0F2922]">
                    {selected.length} &times; {selected.width} &times; {selected.height} {selected.unit}
                  </strong>
                </div>
                <div>
                  <span className="text-[#6B706B]">Quantity:</span>{" "}
                  <strong className="text-[#0F2922]">{selected.quantity.toLocaleString()} units</strong>
                </div>
                <div>
                  <span className="text-[#6B706B]">Stock:</span>{" "}
                  <strong className="text-[#0F2922]">{selected.stockType}</strong>
                </div>
                <div>
                  <span className="text-[#6B706B]">Printing:</span>{" "}
                  <strong className="text-[#0F2922]">{selected.printingSide}</strong>
                </div>
                <div>
                  <span className="text-[#6B706B]">Destination:</span>{" "}
                  <strong className="text-[#0F2922]">
                    {selected.shippingCountry}
                    {selected.shippingRegion ? ` — ${selected.shippingRegion}` : ""}
                  </strong>
                </div>
                <div>
                  <span className="text-[#6B706B]">Finishes:</span>{" "}
                  <strong className="text-[#0F2922]">
                    {selected.finishes.length > 0 ? selected.finishes.join(", ") : "Standard"}
                  </strong>
                </div>
                {selected.projectNotes && (
                  <div className="sm:col-span-2">
                    <span className="text-[#6B706B]">Customer Notes:</span>{" "}
                    <span className="text-[#181A18]">{selected.projectNotes}</span>
                  </div>
                )}
              </div>

              {/* Customer Artwork Files */}
              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#0F2922]">
                  Private Customer Artwork Files ({selected.artworkFiles.length})
                </p>
                {selected.artworkFiles.length === 0 ? (
                  <p className="text-xs text-[#6B706B]">No artwork attached yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selected.artworkFiles.map((f) => (
                      <a
                        key={f.mediaId}
                        href={`/api/admin/media/${f.mediaId}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CFC5] bg-[#F5EFE6] px-3 py-1.5 text-xs font-semibold text-[#0F2922] hover:border-[#0F2922]"
                      >
                        <Download className="h-3.5 w-3.5 text-[#B86B26]" aria-hidden="true" />
                        <span>{f.filename}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* CRM Update Controls */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="crm-status" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                    Order Stage
                  </label>
                  <select
                    id="crm-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as QuoteOrderStatus)}
                    className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 text-sm"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="crm-currency" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                    Quote Currency
                  </label>
                  <select
                    id="crm-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as "USD" | "CAD")}
                    className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 text-sm"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="CAD">CAD (C$)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="crm-unit" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                    Quoted Unit Price ({currency})
                  </label>
                  <input
                    id="crm-unit"
                    type="text"
                    inputMode="decimal"
                    value={unitPrice}
                    onChange={(e) => handleUnitPriceChange(e.target.value)}
                    placeholder="e.g., 2.25"
                    className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="crm-total" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                    Quoted Total ({currency})
                  </label>
                  <input
                    id="crm-total"
                    type="text"
                    inputMode="decimal"
                    value={totalPrice}
                    onChange={(e) => setTotalPrice(e.target.value)}
                    placeholder="Auto-calculated from unit price"
                    className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="crm-carrier" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                    Shipping Carrier
                  </label>
                  <input
                    id="crm-carrier"
                    type="text"
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    placeholder="UPS Ground / FedEx / Canada Post"
                    className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="crm-tracking" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                    Tracking Number
                  </label>
                  <input
                    id="crm-tracking"
                    type="text"
                    value={tracking}
                    onChange={(e) => setTracking(e.target.value)}
                    placeholder="1Z999AA10123456784"
                    className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm font-mono"
                  />
                </div>
              </div>

              {/* Upload Dieline / 3D Proof */}
              <div>
                <label
                  htmlFor="crm-proof-upload"
                  className="mb-1 block text-xs font-semibold text-[#0F2922]"
                >
                  Dieline &amp; 3D Proof Files ({proofFiles.length})
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="crm-proof-upload"
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-[#B5AFA2] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#0F2922]"
                  >
                    {uploadingProof ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <FileUp className="h-3.5 w-3.5 text-[#B86B26]" />
                    )}
                    <span>Attach Dieline / 3D Proof</span>
                  </label>
                  <input
                    id="crm-proof-upload"
                    type="file"
                    onChange={handleUploadProof}
                    className="visually-hidden"
                  />
                  {proofFiles.map((p) => (
                    <a
                      key={p.mediaId}
                      href={`/api/admin/media/${p.mediaId}`}
                      className="rounded-md bg-[#F2F7F5] px-2.5 py-1 text-xs font-medium text-[#0F2922] hover:underline"
                    >
                      {p.filename}
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="crm-status-note" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                  Customer Timeline Update Note (visible on /track-order)
                </label>
                <input
                  id="crm-status-note"
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g., Sent 3D dieline proof and custom USD quote."
                  className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="crm-internal" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                  Internal Production Notes (Admin Only)
                </label>
                <textarea
                  id="crm-internal"
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
                />
              </div>

              {feedback && (
                <p role="status" className="rounded-lg bg-[#F2FAF6] px-3.5 py-2 text-xs font-medium text-[#0F2922]">
                  {feedback}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0F2922] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173B31] disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>Save Quote &amp; Order Update</span>
              </button>
            </form>
          ) : (
            <div className="rounded-2xl border border-[#E6E3DC] bg-white p-8 text-center text-sm text-[#525753]">
              Select a quote or order from the left to price, upload proofs, or update production status.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
