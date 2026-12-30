"use client";

import { useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { FaqItem, PublishStatus } from "@/db/schema";

interface AdminPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  coverAlt: string;
  authorName: string;
  tags: string[];
  faqs: FaqItem[];
  status: PublishStatus;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
}

function emptyPost(): Omit<AdminPost, "id"> & { id: number | null } {
  return {
    id: null,
    title: "",
    slug: "",
    excerpt: "",
    content: "## Introduction\n\nWrite your packaging guide here...",
    coverImageUrl: "/images/hero-packaging.jpg",
    coverAlt: "Custom packaging guide header image",
    authorName: "Packaging Engineering Team",
    tags: ["Custom Packaging", "USA & Canada"],
    faqs: [],
    status: "PUBLISHED",
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
  };
}

export function BlogManager({ initialPosts }: { initialPosts: AdminPost[] }) {
  const [posts, setPosts] = useState<AdminPost[]>(initialPosts);
  const [form, setForm] = useState<Omit<AdminPost, "id"> & { id: number | null }>(
    initialPosts[0] ? { ...initialPosts[0] } : emptyPost()
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      const isEdit = form.id !== null;
      const res = await fetch(
        isEdit ? `/api/admin/blog/${form.id}` : "/api/admin/blog",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Could not save guide.");
      } else {
        const refreshed = await fetch("/api/admin/blog").then((r) => r.json());
        if (refreshed.posts) {
          setPosts(refreshed.posts);
          const found = refreshed.posts.find((p: AdminPost) => p.id === data.id);
          if (found) setForm({ ...found });
        }
        setMsg("Packaging guide saved and indexed in sitemap & /llms.txt.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this packaging guide?")) return;
    const res = await fetch(`/api/admin/blog/${id}`, { method: "DELETE" });
    if (res.ok) {
      const remaining = posts.filter((p) => p.id !== id);
      setPosts(remaining);
      setForm(remaining[0] ? { ...remaining[0] } : emptyPost());
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-4">
        <button
          type="button"
          onClick={() => {
            setForm(emptyPost());
            setMsg("");
            setErr("");
          }}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#B86B26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#9A571C]"
        >
          <Plus className="h-4 w-4" />
          <span>Write New SEO Guide</span>
        </button>

        <div className="space-y-2">
          {posts.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setForm({ ...p });
                setMsg("");
                setErr("");
              }}
              className={`w-full rounded-xl border p-3.5 text-left transition ${
                form.id === p.id
                  ? "border-[#0F2922] bg-white ring-1 ring-[#0F2922]"
                  : "border-[#E6E3DC] bg-white hover:border-[#B8B4AA]"
              }`}
            >
              <p className="text-sm font-semibold text-[#0F2922]">{p.title}</p>
              <p className="mt-1 text-[11px] text-[#6B706B]">
                {p.status} &bull; /blog/{p.slug}
              </p>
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
            {form.id ? "Edit Packaging Guide" : "New Packaging Guide"}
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
          <div className="sm:col-span-2">
            <label htmlFor="blog-title" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Article Title *
            </label>
            <input
              id="blog-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="blog-slug" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              URL Slug
            </label>
            <input
              id="blog-slug"
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 font-mono text-xs"
            />
          </div>
          <div>
            <label htmlFor="blog-status" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Status
            </label>
            <select
              id="blog-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 text-sm"
            >
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
          <div>
            <label htmlFor="blog-cover" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Cover Image URL
            </label>
            <input
              id="blog-cover"
              type="text"
              required
              value={form.coverImageUrl}
              onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-[#D4CFC5] px-3 text-xs"
            />
          </div>
          <div>
            <label htmlFor="blog-alt" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Cover Image Alt Text *
            </label>
            <input
              id="blog-alt"
              type="text"
              required
              value={form.coverAlt}
              onChange={(e) => setForm({ ...form, coverAlt: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-[#D4CFC5] px-3 text-xs"
            />
          </div>
        </div>

        <div>
          <label htmlFor="blog-excerpt" className="mb-1 block text-xs font-semibold text-[#0F2922]">
            Excerpt *
          </label>
          <textarea
            id="blog-excerpt"
            rows={2}
            required
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            className="w-full rounded-lg border border-[#D4CFC5] px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="blog-content" className="mb-1 block text-xs font-semibold text-[#0F2922]">
            Article Content (Supports ## Headings, **bold**, and bullet/numbered lists) *
          </label>
          <textarea
            id="blog-content"
            rows={10}
            required
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full rounded-lg border border-[#D4CFC5] px-3 py-2 font-mono text-xs"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="blog-mt" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              SEO Meta Title
            </label>
            <input
              id="blog-mt"
              type="text"
              value={form.metaTitle}
              onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-[#D4CFC5] px-3 text-xs"
            />
          </div>
          <div>
            <label htmlFor="blog-md" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              SEO Meta Description
            </label>
            <input
              id="blog-md"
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
          <span>Save Guide</span>
        </button>
      </form>
    </div>
  );
}
