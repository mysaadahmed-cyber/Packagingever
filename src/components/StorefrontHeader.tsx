"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Box,
  ChevronDown,
  Menu,
  PackageSearch,
  Phone,
  Search,
  X,
} from "lucide-react";
import { useCurrency } from "./CurrencyContext";

interface NavCategory {
  id: number;
  name: string;
  slug: string;
  shortDescription: string;
  heroImageUrl: string;
  showInNav: boolean;
}

interface HeaderProps {
  brandName: string;
  logoUrl: string;
  phone: string;
  announcementText: string;
  industries: NavCategory[];
  boxStyles: NavCategory[];
  materials: NavCategory[];
}

export function StorefrontHeader({
  brandName,
  logoUrl,
  phone,
  announcementText,
  industries,
  boxStyles,
  materials,
}: HeaderProps) {
  const { currency, setCurrency } = useCurrency();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"industry" | "style" | "material" | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E3DC] bg-white/95 backdrop-blur-md">
      {/* Top North America Announcement & Currency Strip */}
      <div className="bg-[#0F2922] text-[#F5EFE6]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <p className="font-medium tracking-wide">{announcementText}</p>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${phone.replace(/[^+\d]/g, "")}`}
              className="hidden items-center gap-1.5 text-[#E5DCCD] transition hover:text-white md:inline-flex"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{phone}</span>
            </a>
            <Link
              href="/track-order"
              className="inline-flex items-center gap-1 text-[#E5DCCD] transition hover:text-white"
            >
              <PackageSearch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Track Order</span>
            </Link>
            <div
              className="inline-flex items-center rounded border border-white/20 bg-white/10 p-0.5"
              role="group"
              aria-label="Currency selector"
            >
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                aria-pressed={currency === "USD"}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold transition ${
                  currency === "USD"
                    ? "bg-[#C87A2B] text-white"
                    : "text-[#E5DCCD] hover:text-white"
                }`}
              >
                US $ USD
              </button>
              <button
                type="button"
                onClick={() => setCurrency("CAD")}
                aria-pressed={currency === "CAD"}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold transition ${
                  currency === "CAD"
                    ? "bg-[#C87A2B] text-white"
                    : "text-[#E5DCCD] hover:text-white"
                }`}
              >
                CA $ CAD
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`${brandName} logo`}
              className="h-9 w-auto object-contain"
            />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F2922] text-[#F5EFE6]">
              <Box className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
          <span className="font-display text-xl font-semibold tracking-tight text-[#0F2922]">
            {brandName}
          </span>
        </Link>

        {/* Desktop Mega Menu */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
          onMouseLeave={() => setOpenMenu(null)}
        >
          <div className="relative" onMouseEnter={() => setOpenMenu("industry")}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "industry" ? null : "industry")}
              aria-expanded={openMenu === "industry"}
              className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-[#181A18] transition hover:bg-[#F5EFE6] hover:text-[#0F2922]"
            >
              Boxes by Industry
              <ChevronDown className="h-4 w-4 text-[#6B706B]" aria-hidden="true" />
            </button>
            {openMenu === "industry" && (
              <div className="absolute left-0 top-full w-[580px] pt-2">
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E6E3DC] bg-white p-4 shadow-xl">
                  {industries.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/boxes-by-industry/${cat.slug}`}
                      onClick={() => setOpenMenu(null)}
                      className="flex items-start gap-3 rounded-lg p-2.5 transition hover:bg-[#FAFAF8]"
                    >
                      <img
                        src={cat.heroImageUrl}
                        alt=""
                        fetchPriority="low"
                        className="h-11 w-14 shrink-0 rounded-md object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#0F2922]">{cat.name}</p>
                        <p className="line-clamp-1 text-xs text-[#525753]">
                          {cat.shortDescription}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative" onMouseEnter={() => setOpenMenu("style")}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "style" ? null : "style")}
              aria-expanded={openMenu === "style"}
              className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-[#181A18] transition hover:bg-[#F5EFE6] hover:text-[#0F2922]"
            >
              Boxes by Style
              <ChevronDown className="h-4 w-4 text-[#6B706B]" aria-hidden="true" />
            </button>
            {openMenu === "style" && (
              <div className="absolute left-0 top-full w-[580px] pt-2">
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E6E3DC] bg-white p-4 shadow-xl">
                  {boxStyles.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/boxes-by-style/${cat.slug}`}
                      onClick={() => setOpenMenu(null)}
                      className="flex items-start gap-3 rounded-lg p-2.5 transition hover:bg-[#FAFAF8]"
                    >
                      <img
                        src={cat.heroImageUrl}
                        alt=""
                        fetchPriority="low"
                        className="h-11 w-14 shrink-0 rounded-md object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#0F2922]">{cat.name}</p>
                        <p className="line-clamp-1 text-xs text-[#525753]">
                          {cat.shortDescription}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative" onMouseEnter={() => setOpenMenu("material")}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "material" ? null : "material")}
              aria-expanded={openMenu === "material"}
              className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-[#181A18] transition hover:bg-[#F5EFE6] hover:text-[#0F2922]"
            >
              Materials
              <ChevronDown className="h-4 w-4 text-[#6B706B]" aria-hidden="true" />
            </button>
            {openMenu === "material" && (
              <div className="absolute left-0 top-full w-[340px] pt-2">
                <div className="space-y-1 rounded-xl border border-[#E6E3DC] bg-white p-3 shadow-xl">
                  {materials.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/materials/${cat.slug}`}
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-lg px-3 py-2 transition hover:bg-[#FAFAF8]"
                    >
                      <p className="text-sm font-semibold text-[#0F2922]">{cat.name}</p>
                      <p className="line-clamp-1 text-xs text-[#525753]">
                        {cat.shortDescription}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/blog"
            className="rounded-md px-3 py-2 text-sm font-medium text-[#181A18] transition hover:bg-[#F5EFE6] hover:text-[#0F2922]"
          >
            Packaging Guides
          </Link>
        </nav>

        {/* Search & Primary Quote CTA */}
        <div className="flex items-center gap-2.5">
          <search className="hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <label htmlFor="header-search" className="visually-hidden">
                Search custom boxes
              </label>
              <input
                id="header-search"
                type="search"
                name="q"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search mailers, rigid, serum..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="w-48 rounded-lg border border-[#D9D5CC] bg-[#FAFAF8] py-2 pl-9 pr-3 text-sm text-[#181A18] placeholder:text-[#767A76] focus:border-[#0F2922] focus:bg-white lg:w-56"
              />
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B706B]"
                aria-hidden="true"
              />
            </form>
          </search>

          <Link
            href="/quote"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#B86B26] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9A571C]"
          >
            Get Custom Quote
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E6E3DC] text-[#0F2922] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E6E3DC] bg-white px-4 py-5 lg:hidden">
          <search className="mb-4 block">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <label htmlFor="mobile-search" className="visually-hidden">
                Search custom boxes
              </label>
              <input
                id="mobile-search"
                type="search"
                name="q"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search boxes, styles, materials..."
                className="flex-1 rounded-lg border border-[#D9D5CC] px-3 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#0F2922] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Search
              </button>
            </form>
          </search>

          <div className="space-y-4">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#6B706B]">
                Boxes by Industry
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {industries.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/boxes-by-industry/${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-2.5 py-2 text-sm text-[#181A18] hover:bg-[#F5EFE6]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#6B706B]">
                Boxes by Style
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {boxStyles.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/boxes-by-style/${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-2.5 py-2 text-sm text-[#181A18] hover:bg-[#F5EFE6]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-[#E6E3DC] pt-3">
              <Link
                href="/blog"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#0F2922]"
              >
                Packaging Guides
              </Link>
              <Link
                href="/track-order"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#0F2922]"
              >
                Track Quote / Order
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
