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
    getCategoryBySlug(slug, "BOX_STYLE"),
  ]);
  if (!result) return { title: "Box Style Not Found" };

  const { category } = result;
  return buildPageMetadata({
    brandName: settings.brandName,
    domain: settings.domain,
    title: category.metaTitle || `${category.name} Wholesale`,
    description: category.metaDescription || category.shortDescription,
    path: `/boxes-by-style/${category.slug}`,
    canonicalUrl: category.canonicalUrl,
    imageUrl: category.heroImageUrl,
    noIndex: category.noIndex,
  });
}

export default async function BoxStyleCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, result] = await Promise.all([
    getSiteSettings(),
    getCategoryBySlug(slug, "BOX_STYLE"),
  ]);

  if (!result) {
    await checkAndApplyRedirect(`/boxes-by-style/${slug}`);
    notFound();
  }

  return (
    <CategoryCollectionView
      domain={settings.domain}
      sectionLabel="Boxes by Style"
      sectionPath="/boxes-by-style"
      category={result.category}
      products={result.products}
    />
  );
}
