"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { CheckCircle2, FileUp, Loader2, ShieldCheck, Trash2 } from "lucide-react";
import { useCurrency } from "./CurrencyContext";
import type { AttachmentRef } from "@/db/schema";

interface CustomQuoteFormProps {
  compact?: boolean;
  defaultProductId?: number | null;
  defaultProductName?: string;
  defaultBoxStyle?: string;
  stockOptions?: string[];
  printingOptions?: string[];
  finishOptions?: string[];
  heading?: string;
}

const DEFAULT_BOX_STYLES = [
  "Custom Mailer Boxes",
  "Rigid Luxury Boxes",
  "Folding Cartons (Tuck-End)",
  "Sleeve & Tray Drawer Boxes",
  "Retail Display Boxes (PDQ)",
  "Custom Gable Boxes",
  "Window Cut-Out Boxes",
  "Eco Kraft Boxes",
];

const DEFAULT_STOCKS = [
  "18pt SBS Paperboard (350gsm)",
  "24pt Heavyweight SBS (450gsm)",
  "E-Flute Corrugated (White)",
  "E-Flute Corrugated (Natural Kraft)",
  "B-Flute Heavy Corrugated",
  "18pt Eco Unbleached Kraft",
  "1200gsm Rigid Chipboard",
];

const DEFAULT_PRINTING = [
  "Outside Only (CMYK)",
  "Inside & Outside (CMYK)",
  "Pantone PMS Spot Colors",
  "1–2 Color Minimalist Soy Ink",
  "No Printing (Plain Custom Size)",
];

const DEFAULT_FINISHES = [
  "Matte Lamination",
  "Soft-Touch Velvet",
  "Gloss Lamination",
  "Gold / Silver Foil Stamping",
  "Spot UV",
  "Embossing / Debossing",
  "Clear PET Window",
  "Custom Foam / Paper Insert",
];

export function CustomQuoteForm({
  compact = false,
  defaultProductId = null,
  defaultProductName = "Custom Packaging Box",
  defaultBoxStyle = "Custom Mailer Boxes",
  stockOptions = DEFAULT_STOCKS,
  printingOptions = DEFAULT_PRINTING,
  finishOptions = DEFAULT_FINISHES,
  heading = "Request Your Custom Box Quote",
}: CustomQuoteFormProps) {
  const formId = useId();
  const { currency, setCurrency } = useCurrency();

  const [boxStyle, setBoxStyle] = useState(defaultBoxStyle);
  const [unit, setUnit] = useState<"in" | "cm" | "mm">("in");
  const [length, setLength] = useState("9");
  const [width, setWidth] = useState("6");
  const [height, setHeight] = useState("3");
  const [quantity, setQuantity] = useState("500");
  const [stockType, setStockType] = useState(stockOptions[0] || DEFAULT_STOCKS[0]);
  const [printingSide, setPrintingSide] = useState(printingOptions[0] || DEFAULT_PRINTING[0]);
  const [finishes, setFinishes] = useState<string[]>([]);
  const [shippingCountry, setShippingCountry] = useState<"US" | "CA">(
    currency === "CAD" ? "CA" : "US"
  );
  const [shippingRegion, setShippingRegion] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [projectNotes, setProjectNotes] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");

  const [artworkFiles, setArtworkFiles] = useState<AttachmentRef[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const toggleFinish = (finish: string) => {
    setFinishes((prev) =>
      prev.includes(finish) ? prev.filter((f) => f !== finish) : [...prev, finish]
    );
  };

  const handleCountryChange = (nextCountry: "US" | "CA") => {
    setShippingCountry(nextCountry);
    setCurrency(nextCountry === "CA" ? "CAD" : "USD");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads/artwork", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Could not upload artwork file.");
      } else {
        setArtworkFiles((prev) => [...prev.slice(0, 4), data as AttachmentRef]);
      }
    } catch {
      setUploadError("Network error while uploading artwork.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          companyName,
          shippingCountry,
          shippingRegion,
          currency,
          productId: defaultProductId,
          productName: defaultProductName,
          boxStyle,
          length: Number(length),
          width: Number(width),
          height: Number(height),
          unit,
          quantity: Number(quantity),
          stockType,
          printingSide,
          finishes,
          projectNotes,
          artworkFiles,
          websiteHoneypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Please review the quote form fields.");
      } else {
        setConfirmedRef(data.referenceCode);
      }
    } catch {
      setSubmitError("Could not submit quote right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[#C6DFD4] bg-[#F3FAF6] p-6 text-[#0F2922] shadow-sm sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#1A7F5A]" aria-hidden="true" />
          <div className="space-y-3">
            <h3 className="font-display text-2xl font-semibold">
              Custom Quote Request Received
            </h3>
            <p className="text-sm text-[#2D473E]">
              Our North American packaging desk is preparing your tailored{" "}
              <strong>{currency}</strong> quote and free structural dieline.
            </p>
            <div className="inline-block rounded-lg border border-[#A9D1BE] bg-white px-4 py-2.5">
              <span className="block text-xs uppercase tracking-wider text-[#525753]">
                Your Quote Reference ID
              </span>
              <span className="font-mono text-lg font-bold tracking-wider text-[#0F2922]">
                {confirmedRef}
              </span>
            </div>
            <p className="text-xs text-[#525753]">
              Specs: {length} &times; {width} &times; {height} {unit} &bull;{" "}
              {Number(quantity).toLocaleString()} units &bull; {stockType} &bull; Shipping to{" "}
              {shippingCountry === "CA" ? "Canada (CAD)" : "USA (USD)"}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href={`/track-order?ref=${encodeURIComponent(confirmedRef)}&email=${encodeURIComponent(customerEmail)}`}
                className="inline-flex min-h-[44px] items-center rounded-lg bg-[#0F2922] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#173B31]"
              >
                Track Quote Status
              </Link>
              <button
                type="button"
                onClick={() => {
                  setConfirmedRef(null);
                  setArtworkFiles([]);
                  setProjectNotes("");
                }}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#0F2922]/25 bg-white px-4 py-2 text-sm font-semibold text-[#0F2922] hover:bg-[#FAFAF8]"
              >
                Submit Another Size
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={`${formId}-title`}
      className="rounded-2xl border border-[#E6E3DC] bg-white p-5 shadow-lg sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-2 border-b border-[#EFECE6] pb-4">
        <div>
          <h2 id={`${formId}-title`} className="font-display text-xl font-semibold text-[#0F2922] sm:text-2xl">
            {heading}
          </h2>
          <p className="mt-0.5 text-xs text-[#525753]">
            100% custom sizing &bull; Free dieline &amp; 3D proof &bull; Quote sent within 2 business hours
          </p>
        </div>
        <span className="rounded-md bg-[#F5EFE6] px-2.5 py-1 text-xs font-semibold text-[#8F4F16]">
          Pricing in {currency}
        </span>
      </div>

      {/* Honeypot anti-spam field hidden from assistive tech */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor={`${formId}-website`}>Leave blank</label>
        <input
          id={`${formId}-website`}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={websiteHoneypot}
          onChange={(e) => setWebsiteHoneypot(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {/* Custom Dimensions */}
        <fieldset className="space-y-2">
          <div className="flex items-center justify-between">
            <legend className="text-xs font-semibold uppercase tracking-wider text-[#0F2922]">
              Internal Dimensions (L &times; W &times; H) *
            </legend>
            <div className="inline-flex rounded-md border border-[#DCD8CF] bg-[#FAFAF8] p-0.5">
              {(["in", "cm", "mm"] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  aria-pressed={unit === u}
                  className={`rounded px-2 py-0.5 text-xs font-semibold transition ${
                    unit === u ? "bg-[#0F2922] text-white" : "text-[#525753] hover:text-[#0F2922]"
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor={`${formId}-l`} className="mb-1 block text-xs font-medium text-[#525753]">
                Length ({unit})
              </label>
              <input
                id={`${formId}-l`}
                name="length"
                type="text"
                inputMode="decimal"
                required
                pattern="^\d+(\.\d{1,2})?$"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm text-[#181A18]"
              />
            </div>
            <div>
              <label htmlFor={`${formId}-w`} className="mb-1 block text-xs font-medium text-[#525753]">
                Width ({unit})
              </label>
              <input
                id={`${formId}-w`}
                name="width"
                type="text"
                inputMode="decimal"
                required
                pattern="^\d+(\.\d{1,2})?$"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm text-[#181A18]"
              />
            </div>
            <div>
              <label htmlFor={`${formId}-h`} className="mb-1 block text-xs font-medium text-[#525753]">
                Height ({unit})
              </label>
              <input
                id={`${formId}-h`}
                name="height"
                type="text"
                inputMode="decimal"
                required
                pattern="^\d+(\.\d{1,2})?$"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm text-[#181A18]"
              />
            </div>
          </div>
        </fieldset>

        {/* Style, Quantity, Stock & Printing */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-style`} className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Box Style *
            </label>
            <select
              id={`${formId}-style`}
              name="boxStyle"
              value={boxStyle}
              onChange={(e) => setBoxStyle(e.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 py-2 text-sm"
            >
              {Array.from(new Set([defaultBoxStyle, ...DEFAULT_BOX_STYLES])).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${formId}-qty`} className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Quantity (Min 100) *
            </label>
            <input
              id={`${formId}-qty`}
              name="quantity"
              type="text"
              inputMode="numeric"
              required
              pattern="^\d+$"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor={`${formId}-stock`} className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Board / Stock *
            </label>
            <select
              id={`${formId}-stock`}
              name="stockType"
              value={stockType}
              onChange={(e) => setStockType(e.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 py-2 text-sm"
            >
              {stockOptions.map((stock) => (
                <option key={stock} value={stock}>
                  {stock}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${formId}-print`} className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Printing Option *
            </label>
            <select
              id={`${formId}-print`}
              name="printingSide"
              value={printingSide}
              onChange={(e) => setPrintingSide(e.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 py-2 text-sm"
            >
              {printingOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Finishes (shown in full mode or collapsible in compact) */}
        {!compact && (
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-[#0F2922]">
              Optional Finishes &amp; Add-Ons
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {finishOptions.map((finish) => {
                const checked = finishes.includes(finish);
                return (
                  <label
                    key={finish}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition ${
                      checked
                        ? "border-[#0F2922] bg-[#F2F7F5] font-semibold text-[#0F2922]"
                        : "border-[#E6E3DC] bg-[#FAFAF8] text-[#525753] hover:border-[#B8B4AA]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFinish(finish)}
                      className="h-4 w-4 accent-[#0F2922]"
                    />
                    <span>{finish}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Shipping Country & Currency */}
        <div className="grid gap-3 sm:grid-cols-2">
          <fieldset>
            <legend className="mb-1 text-xs font-semibold text-[#0F2922]">
              Delivery Country &amp; Currency *
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <label
                className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-lg border text-xs font-semibold transition ${
                  shippingCountry === "US"
                    ? "border-[#0F2922] bg-[#0F2922] text-white"
                    : "border-[#D4CFC5] bg-white text-[#181A18]"
                }`}
              >
                <input
                  type="radio"
                  name={`${formId}-country`}
                  value="US"
                  checked={shippingCountry === "US"}
                  onChange={() => handleCountryChange("US")}
                  className="visually-hidden"
                />
                <span>USA (USD $)</span>
              </label>
              <label
                className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-lg border text-xs font-semibold transition ${
                  shippingCountry === "CA"
                    ? "border-[#0F2922] bg-[#0F2922] text-white"
                    : "border-[#D4CFC5] bg-white text-[#181A18]"
                }`}
              >
                <input
                  type="radio"
                  name={`${formId}-country`}
                  value="CA"
                  checked={shippingCountry === "CA"}
                  onChange={() => handleCountryChange("CA")}
                  className="visually-hidden"
                />
                <span>Canada (CAD C$)</span>
              </label>
            </div>
          </fieldset>

          <div>
            <label htmlFor={`${formId}-region`} className="mb-1 block text-xs font-semibold text-[#0F2922]">
              {shippingCountry === "CA" ? "Province / City" : "State / City"}
            </label>
            <input
              id={`${formId}-region`}
              name="shippingRegion"
              type="text"
              autoComplete="address-level1"
              placeholder={shippingCountry === "CA" ? "e.g., Ontario / Toronto" : "e.g., California / Austin, TX"}
              value={shippingRegion}
              onChange={(e) => setShippingRegion(e.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Contact Details */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-name`} className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Full Name *
            </label>
            <input
              id={`${formId}-name`}
              name="customerName"
              type="text"
              required
              autoComplete="name"
              placeholder="Jane Doe"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor={`${formId}-email`} className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Work Email *
            </label>
            <input
              id={`${formId}-email`}
              name="customerEmail"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@brand.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor={`${formId}-phone`} className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Phone / WhatsApp
            </label>
            <input
              id={`${formId}-phone`}
              name="customerPhone"
              type="tel"
              autoComplete="tel"
              placeholder="+1 (555) 234-5678"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor={`${formId}-company`} className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Company / Brand Name
            </label>
            <input
              id={`${formId}-company`}
              name="companyName"
              type="text"
              autoComplete="organization"
              placeholder="Optional"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Artwork Upload & Notes */}
        <div className="space-y-3">
          <div>
            <label
              htmlFor={`${formId}-artwork`}
              className="mb-1 block text-xs font-semibold text-[#0F2922]"
            >
              Upload Logo / Dieline / Artwork (Optional — PDF, AI, EPS, SVG, PNG, JPG, ZIP up to 15MB)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor={`${formId}-artwork`}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#B5AFA2] bg-[#FAFAF8] px-4 py-2 text-xs font-semibold text-[#0F2922] transition hover:border-[#0F2922] hover:bg-[#F5EFE6]"
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileUp className="h-4 w-4 text-[#B86B26]" aria-hidden="true" />
                )}
                <span>{uploading ? "Validating & uploading..." : "Attach Artwork File"}</span>
              </label>
              <input
                id={`${formId}-artwork`}
                type="file"
                accept=".pdf,.ai,.eps,.svg,.png,.jpg,.jpeg,.webp,.zip"
                onChange={handleFileChange}
                className="visually-hidden"
              />
              {artworkFiles.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {artworkFiles.map((f) => (
                    <li
                      key={f.mediaId}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#F2F7F5] px-2.5 py-1 text-xs font-medium text-[#0F2922]"
                    >
                      <span>{f.filename}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setArtworkFiles((prev) =>
                            prev.filter((item) => item.mediaId !== f.mediaId)
                          )
                        }
                        aria-label={`Remove ${f.filename}`}
                        className="text-[#6B706B] hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {uploadError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                {uploadError}
              </p>
            )}
          </div>

          {!compact && (
            <div>
              <label htmlFor={`${formId}-notes`} className="mb-1 block text-xs font-semibold text-[#0F2922]">
                Project Notes, Insert Details, or Target Delivery Date
              </label>
              <textarea
                id={`${formId}-notes`}
                name="projectNotes"
                rows={3}
                value={projectNotes}
                onChange={(e) => setProjectNotes(e.target.value)}
                placeholder="Tell us about your product weight, custom inserts, Pantone colors, or target launch date..."
                className="w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>

        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
          >
            {submitError}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || uploading}
          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#B86B26] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9A571C] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Submitting Custom Quote...</span>
            </>
          ) : (
            <span>Get Free Custom Quote in {currency}</span>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-[#6B706B]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#1A7F5A]" aria-hidden="true" />
          <span>No obligation &bull; Private artwork encrypted &bull; Free US &amp; Canada shipping</span>
        </p>
      </div>
    </form>
  );
}
