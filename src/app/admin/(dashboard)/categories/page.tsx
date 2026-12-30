import { asc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { categories } from "@/db/schema";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await ensureDatabaseReady();
  const rows = await db
    .select()
    .from(categories)
    .orderBy(asc(categories.type), asc(categories.sortOrder), asc(categories.name));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#0F2922]">
          Categories &amp; Collections
        </h1>
        <p className="mt-1 text-sm text-[#525753]">
          Manage Industries, Box Styles, and Materials with built-in SEO copy and AI summaries.
        </p>
      </div>
      <CategoriesManager initialCategories={rows} />
    </div>
  );
}
