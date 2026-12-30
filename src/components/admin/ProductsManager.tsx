"use client";

import { useState } from "react";
import {
  ExternalLink,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { FaqItem, ProductImage, PublishStatus, SpecRow } from "@/db/schema";

interface AdminProduct {
  id: number;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  longDescription: string;
  images: ProductImage[];
  minOrderQty: number;
  turnaroundDays: string;
  availableStocks: string[];
  availablePrinting: string[];
  availableFinishes: string[];
  specTable: SpecRow[];
  faqs: FaqItem[];
  aiKeyFacts: string[];
  featured: boolean;
  status: PublishStatus;
  categoryIds: number[];
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  noIndex: boolean;
}

interface SimpleCategory {
  id: number;
  name: string;
  type: string;
}

function emptyDraft(): Omit<AdminProduct, "id"> & { id: number | null } {
  return {
    id: null,
    name: "",
    slug: "",
    sku: `PE-${Math.floor(100 + Math.random() * 900)}`,
    shortDescription: "",
    longDescription: "",
    images: [
      {
        url: "/images/mailer-boxes.jpg",
        alt: "Custom printed packaging box studio photograph",
      },
    ],
    minOrderQty: 100,
    turnaroundDays: "6–10 Business Days",
    availableStocks: ["18pt SBS Paperboard", "E-Flute Corrugated (Kraft)", "1200gsm Rigid Chipboard"],
    availablePrinting: ["Outside Only (CMYK)", "Inside & Outside (CMYK)", "Pantone PMS Spot Colors"],
    availableFinishes: ["Matte Lamination", "Soft-Touch Velvet", "Gold/Silver Foil Stamping", "Spot UV"],
    specTable: [
      { label: "Dimensions", value: "100% Custom (Any L × W × H)" },
      { label: "Minimum Order (MOQ)", value: "100 Units" },
      { label: "Delivery", value: "Free Shipping Across USA & Canada" },
    ],
    faqs: [
      {
        question: "Can I order this box in my exact product dimensions?",
        answer: "Yes, every box is die-cut to your exact L × W × H dimensions with zero die charges.",
      },
    ],
    aiKeyFacts: [
      "100% custom-sized to exact L × W × H dimensions for US & Canada brands.",
      "Minimum order starts at 100 units with free structural dieline & 3D proof.",
    ],
    featured: false,
    status: "PUBLISHED",
    categoryIds: [],
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    noIndex: false,
  };
}

export function ProductsManager({
  initialProducts,
  categories,
  domain,
}: {
  initialProducts: AdminProduct[];
  categories: SimpleCategory[];
  domain: string;
}) {
  const [items, setItems] = useState<AdminProduct[]>(initialProducts);
  const [form, setForm] = useState<Omit<AdminProduct, "id"> & { id: number | null }>(
    initialProducts[0] ? { ...initialProducts[0] } : emptyDraft()
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selectProduct = (prod: AdminProduct) => {
    setForm({ ...prod });
    setMessage("");
    setError("");
  };

  const startNew = () => {
    setForm(emptyDraft());
    setMessage("");
    setError("");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("visibility", "PUBLIC");
      fd.append("altText", form.name || file.name);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Image upload failed.");
      } else {
        setForm((prev) => ({
          ...prev,
          images: [
            {
              url: data.url,
              alt: prev.name ? `${prev.name} custom packaging` : file.name,
              mediaId: data.mediaId,
            },
            ...prev.images,
          ],
        }));
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const toggleCategory = (catId: number) => {
    setForm((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(catId)
        ? prev.categoryIds.filter((c) => c !== catId)
        : [...prev.categoryIds, catId],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const isEdit = form.id !== null;
      const endpoint = isEdit
        ? `/api/admin/products/${form.id}`
        : "/api/admin/products";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save product.");
      } else {
        const listRes = await fetch("/api/admin/products");
        const listData = await listRes.json();
        if (listRes.ok && listData.products) {
          setItems(listData.products);
          const updated = listData.products.find(
            (p: AdminProduct) => p.id === data.id
          );
          if (updated) setForm({ ...updated });
        }
        setMessage(
          isEdit
            ? "Product updated! Sitemap and /llms.txt refreshed."
            : "Product created and published! Sitemap and /llms.txt updated."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      const remaining = items.filter((p) => p.id !== id);
      setItems(remaining);
      setForm(remaining[0] ? { ...remaining[0] } : emptyDraft());
      setMessage("Product deleted.");
    }
  };

  const serpTitle = form.metaTitle || `${form.name || "Custom Packaging Box"} Wholesale`;
  const serpDesc =
    form.metaDescription ||
    form.shortDescription ||
    "Custom-sized printed boxes with free dieline proofs and shipping across USA & Canada.";

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Catalog Sidebar */}
      <div className="space-y-3 lg:col-span-4">
        <button
          type="button"
          onClick={startNew}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#B86B26] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#9A571C]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add New Product</span>
        </button>

        <div className="space-y-2">
          {items.map((prod) => (
            <button
              key={prod.id}
              type="button"
              onClick={() => selectProduct(prod)}
              className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                form.id === prod.id
                  ? "border-[#0F2922] bg-white shadow-sm ring-1 ring-[#0F2922]"
                  : "border-[#E6E3DC] bg-white hover:border-[#B8B4AA]"
              }`}
            >
              <img
                src={prod.images[0]?.url || "/images/hero-packaging.jpg"}
                alt=""
                className="h-12 w-14 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0F2922]">{prod.name}</p>
                <p className="text-[11px] text-[#6B706B]">
                  {prod.sku} &bull; {prod.status} &bull; MOQ {prod.minOrderQty}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Product Editor */}
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-sm lg:col-span-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE6] pb-4">
          <h2 className="font-display text-2xl font-semibold text-[#0F2922]">
            {form.id ? `Edit: ${form.name}` : "Create New Custom Product"}
          </h2>
          <div className="flex items-center gap-2">
            {form.id && form.slug && (
              <a
                href={`/products/${form.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[#D4CFC5] px-3 py-1.5 text-xs font-semibold text-[#0F2922]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>View Page</span>
              </a>
            )}
            {form.id && (
              <button
                type="button"
                onClick={() => handleDelete(form.id!)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>
        </div>

        {/* Basic Info */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="prod-name" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Product Name *
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Custom Magnetic Perfume Boxes"
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="prod-slug" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              URL Slug (auto-generated if blank)
            </label>
            <input
              id="prod-slug"
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="custom-magnetic-perfume-boxes"
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 font-mono text-xs"
            />
          </div>

          <div>
            <label htmlFor="prod-sku" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              SKU *
            </label>
            <input
              id="prod-sku"
              type="text"
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 font-mono text-xs"
            />
          </div>

          <div>
            <label htmlFor="prod-moq" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Minimum Order Qty (MOQ)
            </label>
            <input
              id="prod-moq"
              type="number"
              min={1}
              value={form.minOrderQty}
              onChange={(e) => setForm({ ...form, minOrderQty: Number(e.target.value) })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="prod-turnaround" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Turnaround Time
            </label>
            <input
              id="prod-turnaround"
              type="text"
              value={form.turnaroundDays}
              onChange={(e) => setForm({ ...form, turnaroundDays: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="prod-status" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Publish Status
            </label>
            <select
              id="prod-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 text-sm"
            >
              <option value="PUBLISHED">Published (Live)</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium text-[#0F2922]">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 accent-[#0F2922]"
              />
              <span>Feature on Homepage</span>
            </label>
          </div>
        </div>

        {/* Product Images Upload */}
        <div className="space-y-3 rounded-xl border border-[#EFECE6] bg-[#FAFAF8] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0F2922]">
              Product Photos &amp; SEO Alt Text
            </span>
            <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F2922] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#173B31]">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? "Uploading..." : "Upload Product Photo"}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={handleImageUpload}
                className="visually-hidden"
              />
            </label>
          </div>

          <div className="space-y-2.5">
            {form.images.map((img, idx) => (
              <div key={idx} className="flex items-center gap-3 rounded-lg border border-[#E6E3DC] bg-white p-2.5">
                <img src={img.url} alt="" className="h-14 w-18 shrink-0 rounded object-cover" />
                <div className="grid flex-1 gap-1.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={img.url}
                    onChange={(e) => {
                      const next = [...form.images];
                      next[idx] = { ...img, url: e.target.value };
                      setForm({ ...form, images: next });
                    }}
                    placeholder="Image URL"
                    className="rounded border border-[#D4CFC5] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={img.alt}
                    onChange={(e) => {
                      const next = [...form.images];
                      next[idx] = { ...img, alt: e.target.value };
                      setForm({ ...form, images: next });
                    }}
                    placeholder="Descriptive SEO alt text *"
                    className="rounded border border-[#D4CFC5] px-2.5 py-1.5 text-xs"
                  />
                </div>
                {form.images.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        images: form.images.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="Remove image"
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Descriptions */}
        <div className="space-y-3">
          <div>
            <label htmlFor="prod-short" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Short Summary (Card &amp; Hero) *
            </label>
            <textarea
              id="prod-short"
              rows={2}
              required
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prod-long" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Full Product Description (SEO Body Copy) *
            </label>
            <textarea
              id="prod-long"
              rows={5}
              required
              value={form.longDescription}
              onChange={(e) => setForm({ ...form, longDescription: e.target.value })}
              className="w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Categories Assignment */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wider text-[#0F2922]">
            Assign Categories (Industry, Box Style &amp; Material)
          </legend>
          <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto rounded-xl border border-[#EFECE6] bg-[#FAFAF8] p-3 sm:grid-cols-3">
            {categories.map((cat) => (
              <label key={cat.id} className="flex cursor-pointer items-center gap-2 text-xs text-[#181A18]">
                <input
                  type="checkbox"
                  checked={form.categoryIds.includes(cat.id)}
                  onChange={() => toggleCategory(cat.id)}
                  className="h-4 w-4 accent-[#0F2922]"
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Comma-Separated Spec Options */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="prod-stocks" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Board Stocks (one per line)
            </label>
            <textarea
              id="prod-stocks"
              rows={4}
              value={form.availableStocks.join("\n")}
              onChange={(e) =>
                setForm({
                  ...form,
                  availableStocks: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="w-full rounded-lg border border-[#D4CFC5] px-2.5 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="prod-printing" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Printing Options (one per line)
            </label>
            <textarea
              id="prod-printing"
              rows={4}
              value={form.availablePrinting.join("\n")}
              onChange={(e) =>
                setForm({
                  ...form,
                  availablePrinting: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="w-full rounded-lg border border-[#D4CFC5] px-2.5 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="prod-finishes" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Finishes (one per line)
            </label>
            <textarea
              id="prod-finishes"
              rows={4}
              value={form.availableFinishes.join("\n")}
              onChange={(e) =>
                setForm({
                  ...form,
                  availableFinishes: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="w-full rounded-lg border border-[#D4CFC5] px-2.5 py-2 text-xs"
            />
          </div>
        </div>

        {/* AI Key Facts & SEO Preview */}
        <div className="space-y-4 rounded-xl border border-[#DFD7C8] bg-[#F5EFE6]/55 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[#8F4F16]">
            SEO &amp; AI Search Optimization (GEO / AEO)
          </h3>

          <div>
            <label htmlFor="prod-ai-facts" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              AI Key Facts (one concise bullet per line — exported to /llms-full.txt &amp; Product Page)
            </label>
            <textarea
              id="prod-ai-facts"
              rows={3}
              value={form.aiKeyFacts.join("\n")}
              onChange={(e) =>
                setForm({
                  ...form,
                  aiKeyFacts: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="w-full rounded-lg border border-[#D4CFC5] bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-meta-title" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                SEO Meta Title ({form.metaTitle.length}/60 chars)
              </label>
              <input
                id="prod-meta-title"
                type="text"
                value={form.metaTitle}
                onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="prod-meta-desc" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                SEO Meta Description ({form.metaDescription.length}/160 chars)
              </label>
              <input
                id="prod-meta-desc"
                type="text"
                value={form.metaDescription}
                onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 text-xs"
              />
            </div>
          </div>

          {/* Live Google SERP Preview */}
          <div className="rounded-lg border border-[#E6E3DC] bg-white p-3.5">
            <p className="text-[11px] text-[#525753]">
              {domain.replace(/\/+$/, "")}/products/{form.slug || "your-product-slug"}
            </p>
            <p className="mt-0.5 text-base font-medium text-[#1A0DAB]">{serpTitle}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-[#4D5156]">{serpDesc}</p>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="rounded-lg bg-[#F2FAF6] px-3.5 py-2.5 text-xs font-medium text-[#0F2922]">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0F2922] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#173B31] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{form.id ? "Save Product Changes" : "Publish New Product"}</span>
        </button>
      </form>
    </div>
  );
}
