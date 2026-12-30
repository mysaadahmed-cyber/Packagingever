"use client";

import { useState } from "react";
import { ImagePlus, KeyRound, Loader2, Save } from "lucide-react";
import type { SocialLinks } from "@/db/schema";

interface SiteSettingsData {
  brandName: string;
  tagline: string;
  domain: string;
  phone: string;
  whatsapp: string;
  email: string;
  usAddress: string;
  caAddress: string;
  defaultCurrency: string;
  cadRate: string;
  announcementText: string;
  turnaroundText: string;
  minOrderText: string;
  logoUrl: string;
  ogImageUrl: string;
  socialLinks: SocialLinks;
}

export function SettingsManager({
  initialSettings,
}: {
  initialSettings: SiteSettingsData;
}) {
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("visibility", "PUBLIC");
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        setForm((prev) => ({ ...prev, logoUrl: data.url }));
      } else {
        setErr(data.error || "Logo upload failed.");
      }
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  };

  const saveBrandSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          cadRate: Number(form.cadRate),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Could not update brand settings.");
      } else {
        setMsg(
          "Brand identity updated across Header, Footer, SEO metadata, JSON-LD, Sitemap, and /llms.txt!"
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPw(true);
    setPwMsg("");
    setPwErr("");
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwErr(data.error || "Password update failed.");
      } else {
        setPwMsg("Admin password updated securely.");
        setCurrentPassword("");
        setNewPassword("");
      }
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={saveBrandSettings}
        className="space-y-5 rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-sm"
      >
        <div className="border-b border-[#EFECE6] pb-3">
          <h2 className="font-display text-xl font-semibold text-[#0F2922]">
            White-Label Brand Identity &amp; North America Settings
          </h2>
          <p className="text-xs text-[#525753]">
            Drop in your finalized brand name, domain, US/Canada phone, WhatsApp, and logo anytime
            — changes take effect site-wide immediately.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-brand" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Brand Name *
            </label>
            <input
              id="set-brand"
              type="text"
              required
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-domain" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Canonical Website URL *
            </label>
            <input
              id="set-domain"
              type="url"
              required
              value={form.domain}
              onChange={(e) => setForm({ ...form, domain: e.target.value })}
              placeholder="https://yourbrand.com"
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="set-tagline" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Brand Tagline *
            </label>
            <input
              id="set-tagline"
              type="text"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-phone" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Phone Number *
            </label>
            <input
              id="set-phone"
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-whatsapp" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              WhatsApp Number (with country code)
            </label>
            <input
              id="set-whatsapp"
              type="text"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="+18005550194"
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-email" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Sales / Quote Email *
            </label>
            <input
              id="set-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="set-curr" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                Default Currency
              </label>
              <select
                id="set-curr"
                value={form.defaultCurrency}
                onChange={(e) => setForm({ ...form, defaultCurrency: e.target.value })}
                className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] bg-white px-3 text-sm"
              >
                <option value="USD">USD ($)</option>
                <option value="CAD">CAD (C$)</option>
              </select>
            </div>
            <div>
              <label htmlFor="set-cad" className="mb-1 block text-xs font-semibold text-[#0F2922]">
                CAD Rate (per 1 USD)
              </label>
              <input
                id="set-cad"
                type="text"
                inputMode="decimal"
                value={form.cadRate}
                onChange={(e) => setForm({ ...form, cadRate: e.target.value })}
                className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="set-us" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              USA Office / Hub Address
            </label>
            <input
              id="set-us"
              type="text"
              value={form.usAddress}
              onChange={(e) => setForm({ ...form, usAddress: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-ca" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Canada Office / Hub Address
            </label>
            <input
              id="set-ca"
              type="text"
              value={form.caAddress}
              onChange={(e) => setForm({ ...form, caAddress: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="set-banner" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Top Announcement Bar Text
            </label>
            <input
              id="set-banner"
              type="text"
              value={form.announcementText}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Brand Logo (Optional PNG / WebP)
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="Leave blank to use geometric box mark, or upload logo..."
                className="min-h-[42px] flex-1 rounded-lg border border-[#D4CFC5] px-3 text-xs"
              />
              <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F2922] px-4 text-xs font-semibold text-white">
                {uploadingLogo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                <span>Upload Logo</span>
                <input type="file" accept=".png,.jpg,.jpeg,.webp" onChange={handleLogoUpload} className="visually-hidden" />
              </label>
            </div>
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
          <span>Save Brand Settings</span>
        </button>
      </form>

      {/* Admin Security — Change Password */}
      <form
        onSubmit={updatePassword}
        className="space-y-4 rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-sm"
      >
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-[#0F2922]">
          <KeyRound className="h-5 w-5 text-[#B86B26]" aria-hidden="true" />
          <span>Admin Account Security</span>
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pw-current" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              Current Password *
            </label>
            <input
              id="pw-current"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="pw-new" className="mb-1 block text-xs font-semibold text-[#0F2922]">
              New Password (min 10 chars) *
            </label>
            <input
              id="pw-new"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#D4CFC5] px-3 text-sm"
            />
          </div>
        </div>

        {pwErr && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800">{pwErr}</p>}
        {pwMsg && <p role="status" className="rounded-lg bg-[#F2FAF6] px-3 py-2 text-xs text-[#0F2922]">{pwMsg}</p>}

        <button
          type="submit"
          disabled={savingPw}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#B86B26] px-5 py-2 text-sm font-semibold text-white hover:bg-[#9A571C]"
        >
          {savingPw ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          <span>Update Admin Password</span>
        </button>
      </form>
    </div>
  );
}
