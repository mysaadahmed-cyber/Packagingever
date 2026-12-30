"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Plus,
  Trash2,
} from "lucide-react";
import type { SeoAuditIssue } from "@/lib/data/queries";

interface RedirectRule {
  id: number;
  sourcePath: string;
  destinationPath: string;
  statusCode: number;
  hits: number;
}

export function SeoCenterClient({
  auditScore,
  checkedCount,
  issues,
  initialRedirects,
}: {
  auditScore: number;
  checkedCount: number;
  issues: SeoAuditIssue[];
  initialRedirects: RedirectRule[];
}) {
  const [rules, setRules] = useState<RedirectRule[]>(initialRedirects);
  const [sourcePath, setSourcePath] = useState("");
  const [destinationPath, setDestinationPath] = useState("");
  const [statusCode, setStatusCode] = useState(301);
  const [error, setError] = useState("");

  const addRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/redirects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourcePath, destinationPath, statusCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not add redirect.");
      return;
    }
    const refreshed = await fetch("/api/admin/redirects").then((r) => r.json());
    if (refreshed.redirects) setRules(refreshed.redirects);
    setSourcePath("");
    setDestinationPath("");
  };

  const removeRedirect = async (id: number) => {
    const res = await fetch(`/api/admin/redirects?id=${id}`, { method: "DELETE" });
    if (res.ok) setRules((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Live Technical SEO & AI Search Endpoints */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "XML Sitemap", href: "/sitemap.xml", desc: "Auto-updated for Google & Bing" },
          { label: "Robots.txt", href: "/robots.txt", desc: "Crawler & admin guard rules" },
          { label: "AI Index (/llms.txt)", href: "/llms.txt", desc: "ChatGPT, Perplexity & Gemini index" },
          { label: "Full AI Specs (/llms-full.txt)", href: "/llms-full.txt", desc: "Full specs, MOQs & materials" },
        ].map((ep) => (
          <a
            key={ep.href}
            href={ep.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between rounded-2xl border border-[#E6E3DC] bg-white p-5 transition hover:border-[#0F2922]"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#0F2922]">{ep.label}</span>
              <ExternalLink className="h-4 w-4 text-[#B86B26]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-xs text-[#525753]">{ep.desc}</p>
          </a>
        ))}
      </section>

      {/* Automated SEO & AI Health Audit */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFECE6] pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#0F2922]">
              SEO &amp; AI Optimization Health Audit
            </h2>
            <p className="text-xs text-[#525753]">
              Checked {checkedCount} products, categories, and guides for meta lengths, alt tags,
              FAQs, and AI key facts.
            </p>
          </div>
          <span className="rounded-full bg-[#F2FAF6] px-4 py-1.5 font-display text-xl font-bold text-[#0F2922]">
            {auditScore}/100
          </span>
        </div>

        {issues.length === 0 ? (
          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-[#1A7F5A]">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <span>Every published page passes all SEO and AI readiness checks!</span>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[#EFECE6]">
            {issues.map((issue, idx) => (
              <li key={idx} className="flex items-start gap-3 py-3 text-sm">
                <AlertTriangle
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    issue.severity === "error" ? "text-red-600" : "text-[#B86B26]"
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <span className="font-semibold text-[#0F2922]">
                    [{issue.entityType}] {issue.title}
                  </span>
                  <p className="text-xs text-[#525753]">{issue.message}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 301 / 302 Redirect Manager */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6">
        <h2 className="font-display text-xl font-semibold text-[#0F2922]">
          301 / 302 URL Redirect Manager
        </h2>
        <p className="mt-1 text-xs text-[#525753]">
          Redirects are also created automatically whenever you rename a product, category, or blog
          slug so your Google rankings never drop.
        </p>

        <form onSubmit={addRedirect} className="mt-4 grid gap-3 sm:grid-cols-12">
          <input
            type="text"
            required
            placeholder="/old-wordpress-url"
            value={sourcePath}
            onChange={(e) => setSourcePath(e.target.value)}
            className="min-h-[44px] rounded-lg border border-[#D4CFC5] px-3 font-mono text-xs sm:col-span-4"
          />
          <input
            type="text"
            required
            placeholder="/products/new-url"
            value={destinationPath}
            onChange={(e) => setDestinationPath(e.target.value)}
            className="min-h-[44px] rounded-lg border border-[#D4CFC5] px-3 font-mono text-xs sm:col-span-4"
          />
          <select
            value={statusCode}
            onChange={(e) => setStatusCode(Number(e.target.value))}
            className="min-h-[44px] rounded-lg border border-[#D4CFC5] bg-white px-3 text-xs sm:col-span-2"
          >
            <option value={301}>301 Permanent</option>
            <option value={302}>302 Temporary</option>
          </select>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg bg-[#0F2922] px-4 text-xs font-semibold text-white hover:bg-[#173B31] sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-2 text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#FAFAF8] uppercase tracking-wider text-[#6B706B]">
              <tr>
                <th className="px-4 py-2.5">Source Path</th>
                <th className="px-4 py-2.5">Destination</th>
                <th className="px-4 py-2.5">Code</th>
                <th className="px-4 py-2.5">Hits</th>
                <th className="px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {rules.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-4 text-[#6B706B]">
                    No manual redirects configured yet.
                  </td>
                </tr>
              ) : (
                rules.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2.5 font-mono text-[#0F2922]">{r.sourcePath}</td>
                    <td className="px-4 py-2.5 font-mono text-[#525753]">{r.destinationPath}</td>
                    <td className="px-4 py-2.5 font-semibold">{r.statusCode}</td>
                    <td className="px-4 py-2.5">{r.hits}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => removeRedirect(r.id)}
                        aria-label="Delete redirect"
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
