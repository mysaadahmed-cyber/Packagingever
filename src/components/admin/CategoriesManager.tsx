"use client";

import { useState } from "react";
import { ImagePlus, Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { CategoryType, FaqItem } from "@/db/schema";

interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  type: CategoryType;
  shortDescription: string;
  richContent: string;
  heroImageUrl: string;
  heroImageAlt: string;
  showInNav: boolean;
  sortOrder: number;
  faqs: FaqItem[];
  aiSummary: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  noIndex: boolean;
}

function emptyCategory(): Omit<AdminCategory, "id"> & { id: number | null } {
  return {
    id: null,
    name: "",
    slug: "",
    type: "INDUSTRY",
    shortDescription: "",
    richContent: "",
    heroImageUrl: "/images/hero-packaging.jpg",
    heroImageAlt: "Custom packaging collection photo",
    showInNav: true,
    sortOrder: 0,
    faqs: [],
    aiSummary: "",
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    noIndex: false,
  };
}

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: AdminCategory[];
}) {
  const [list, setList] = useState<AdminCategory[]>(initialCategories);
  const [form, setForm] = useState<Omit<AdminCategory, "id"> & { id: number | null }>(
    initialCategories[0] ? { ...initialCategories[0] } : emptyCategory()
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("visibility", "PUBLIC");
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        setForm((prev) => ({ ...prev, heroImageUrl: data.url }));
      } else {
        setErr(data.error || "Upload failed.");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      const isEdit = form.id !== null;
      const res = await fetch(
        isEdit ? `/api/admin/categories/${form.id}` : "/api/admin/categories",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Save failed.");
      } else {
        const refreshed = await fetch("/api/admin/categories").then((r) => r.json());
        if (refreshed.categories) {
          setList(refreshed.categories);
          const found = refreshed.categories.find((c: AdminCategory) => c.id === data.id);
          if (found) setForm({ ...found });
        }
        setMsg("Category saved and storefront navigation updated.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this category?")) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      const remaining = list.filter((c) => c.id !== id);
      setList(remaining);
      setForm(remaining[0] ? { ...remaining[0] } : emptyCategory());
      setMsg("Category deleted.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-4">
        <button
          type="button"
          onClick={() => {
            setForm(emptyCategory());
            setMsg("");
            setErr("");
          }}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#B86B26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#9A571C]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>

        <div className="max-h-[680px] space-y-2 overflow-y-auto pr-1">
          {list.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setForm({ ...c });
                setMsg("");
                setErr("");
              }}
              className={`w-full rounded-xl border p-3 text-left transition ${
                form.id === c.id
                  ? "border-[#0F2922] bg-white ring-1 ring-[#0F2922]"
                  : "border-[#E6E3DC] bg-white hover:border-[#B8B4AA]"
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B86B26]">
                {c.type.replace("_", " ")}
              </span>
              <p className="text-sm font-semibold text-[#0F2922]">{c.name}</p>
              <p className="font-mono text-[11px] text-[#6B706B]">/{c.slug}</p>
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-sm lg:col-span-8"
      >
        <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
          <h2 className="font-display text-xl font-semibold text-[#0F2922]">
            {form.id ? `Edit: ${form.name}` : "New Category"}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() => handleDelete(form.id!)}
              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cat-name" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Category Name *
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cat-type" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Collection Type *
            </label>
            <select
              id="cat-type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as CategoryType })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 text-sm"
            >
              <option value="INDUSTRY">Industry (/boxes-by-industry/...)</option>
              <option value="BOX_STYLE">Box Style (/boxes-by-style/...)</option>
              <option value="MATERIAL">Material (/materials/...)</option>
            </select>
          </div>
          <div>
            <label htmlFor="cat-slug" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              URL Slug
            </label>
            <input
              id="cat-slug"
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 font-mono text-xs"
            />
          </div>
          <div className="flex items-end gap-4">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-semibold text-[#0F2922]">
              <input
                type="checkbox"
                checked={form.showInNav}
                onChange={(e) => setForm({ ...form, showInNav: e.target.checked })}
                className="h-4 w-4 accent-[#0F2922]"
              />
              <span>Show in Header Mega-Menu</span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#EFECE6] bg-[#FAFAF8] p-3.5">
          <img
            src={form.heroImageUrl}
            alt=""
            className="h-16 w-20 rounded-lg object-cover"
          />
          <div className="flex-1 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={form.heroImageUrl}
                onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })}
                placeholder="Hero Image URL"
                className="flex-1 rounded border border-[#D4CFC5] bg-white px-2.5 py-1.5 text-xs"
              />
              <label className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#0F2922] px-3 py-1.5 text-xs font-semibold text-white">
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                <span>Upload</span>
                <input type="file" accept=".png,.jpg,.jpeg,.webp" onChange={handleUpload} className="visually-hidden" />
              </label>
            </div>
            <input
              type="text"
              required
              value={form.heroImageAlt}
              onChange={(e) => setForm({ ...form, heroImageAlt: e.target.value })}
              placeholder="Hero image SEO alt text *"
              className="w-full rounded border border-[#D4CFC5] bg-white px-2.5 py-1.5 text-xs"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cat-short" className="mb-1 block text-xs font-semibold text-[#0F2922]">
            Short Description *
          </label>
          <textarea
            id="cat-short"
            rows={2}
            required
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            className="w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="cat-rich" className="mb-1 block text-xs font-semibold text-[#0F2922]">
            SEO Editorial Content *
          </label>
          <textarea
            id="cat-rich"
            rows={4}
            required
            value={form.richContent}
            onChange={(e) => setForm({ ...form, richContent: e.target.value })}
            className="w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="cat-ai" className="mb-1 block text-xs font-semibold text-[#0F2922]">
            AI Manufacturing Summary (shown on category page &amp; llms.txt)
          </label>
          <textarea
            id="cat-ai"
            rows={2}
            value={form.aiSummary}
            onChange={(e) => setForm({ ...form, aiSummary: e.target.value })}
            className="w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-xs"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="cat-mt" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              SEO Meta Title
            </label>
            <input
              id="cat-mt"
              type="text"
              value={form.metaTitle}
              onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-[#D4CFC5] px-3 text-xs"
            />
          </div>
          <div>
            <label htmlFor="cat-md" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              SEO Meta Description
            </label>
            <input
              id="cat-md"
              type="text"
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-[#D4CFC5] px-3 text-xs"
            />
          </div>
        </div>

        {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800">{err}</p>}
        {msg && <p role="status" className="rounded-lg bg-[#F2FAF6] px-3 py-2 text-xs text-[#0F2922]">{msg}</p>}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0F2922] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#173B31]"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save Category</span>
        </button>
      </form>
    </div>
  );
}
