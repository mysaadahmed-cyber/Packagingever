import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { categories, productCategories, products } from "@/db/schema";
import { ProductsManager } from "@/components/admin/ProductsManager";
import { getSiteSettings } from "@/lib/data/queries";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await ensureDatabaseReady();
  const [settings, allProducts, allLinks, allCategories] = await Promise.all([
    getSiteSettings(),
    db.select().from(products).orderBy(desc(products.updatedAt)),
    db.select().from(productCategories),
    db
      .select({ id: categories.id, name: categories.name, type: categories.type })
      .from(categories)
      .orderBy(asc(categories.type), asc(categories.name)),
  ]);

  const catMap = new Map<number, number[]>();
  for (const link of allLinks) {
    const arr = catMap.get(link.productId) || [];
    arr.push(link.categoryId);
    catMap.set(link.productId, arr);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#0F2922]">
          Product Catalog Manager
        </h1>
        <p className="mt-1 text-sm text-[#525753]">
          Upload new custom packaging products, manage photos, configure stock/finish choices, and
          optimize SEO &amp; AI Key Facts.
        </p>
      </div>
      <ProductsManager
        initialProducts={allProducts.map((p) => ({
          ...p,
          categoryIds: catMap.get(p.id) || [],
        }))}
        categories={allCategories}
        domain={settings.domain}
      />
    </div>
  );
}
