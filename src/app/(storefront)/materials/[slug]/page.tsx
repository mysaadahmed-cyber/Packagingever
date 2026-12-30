import { notFound } from "next/navigation";
import { CategoryCollectionView } from "@/components/CategoryCollectionView";
import { getCategoryBySlug, getSiteSettings } from "@/lib/data/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { checkAndApplyRedirect } from "@/lib/seo/redirects";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, result] = await Promise.all([
    getSiteSettings(),
    getCategoryBySlug(slug, "MATERIAL"),
  ]);
  if (!result) return { title: "Material Not Found" };

  const { category } = result;
  return buildPageMetadata({
    brandName: settings.brandName,
    domain: settings.domain,
    title: category.metaTitle || `${category.name} Packaging`,
    description: category.metaDescription || category.shortDescription,
    path: `/materials/${category.slug}`,
    canonicalUrl: category.canonicalUrl,
    imageUrl: category.heroImageUrl,
    noIndex: category.noIndex,
  });
}

export default async function MaterialCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, result] = await Promise.all([
    getSiteSettings(),
    getCategoryBySlug(slug, "MATERIAL"),
  ]);

  if (!result) {
    await checkAndApplyRedirect(`/materials/${slug}`);
    notFound();
  }

  return (
    <CategoryCollectionView
      domain={settings.domain}
      sectionLabel="Packaging Materials"
      sectionPath="/materials"
      category={result.category}
      products={result.products}
    />
  );
}
