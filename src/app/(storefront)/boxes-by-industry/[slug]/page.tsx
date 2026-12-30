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
    getCategoryBySlug(slug, "INDUSTRY"),
  ]);
  if (!result) return { title: "Industry Not Found" };

  const { category } = result;
  return buildPageMetadata({
    brandName: settings.brandName,
    domain: settings.domain,
    title: category.metaTitle || `${category.name} Wholesale`,
    description: category.metaDescription || category.shortDescription,
    path: `/boxes-by-industry/${category.slug}`,
    canonicalUrl: category.canonicalUrl,
    imageUrl: category.heroImageUrl,
    noIndex: category.noIndex,
  });
}

export default async function IndustryCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, result] = await Promise.all([
    getSiteSettings(),
    getCategoryBySlug(slug, "INDUSTRY"),
  ]);

  if (!result) {
    await checkAndApplyRedirect(`/boxes-by-industry/${slug}`);
    notFound();
  }

  return (
    <CategoryCollectionView
      domain={settings.domain}
      sectionLabel="Boxes by Industry"
      sectionPath="/boxes-by-industry"
      category={result.category}
      products={result.products}
    />
  );
}
