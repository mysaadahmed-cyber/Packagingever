"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Box,
  ClipboardList,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  SearchCheck,
  Settings,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Quotes & Orders", icon: ClipboardList },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/blog", label: "Packaging Guides", icon: BookOpen },
  { href: "/admin/seo", label: "SEO & AI Center", icon: SearchCheck },
  { href: "/admin/settings", label: "Brand & Settings", icon: Settings },
];

export function AdminShell({
  brandName,
  userEmail,
  children,
}: {
  brandName: string;
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F5F1] lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b border-[#213E35] bg-[#0F2922] text-[#E5E0D6] lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C87A2B] text-white">
              <Box className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <span className="block font-display text-base font-semibold leading-none text-white">
                {brandName}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-[#D8944F]">
                Admin Control
              </span>
            </div>
          </Link>
        </div>

        <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#C87A2B] text-white"
                    : "text-[#D7D2C6] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-white/10 p-4 lg:mt-auto lg:block">
          <p className="truncate text-xs text-[#A8A49B]">{userEmail}</p>
          <div className="mt-3 flex flex-col gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D8944F] hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Live Storefront</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-left text-xs font-medium text-[#D7D2C6] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
