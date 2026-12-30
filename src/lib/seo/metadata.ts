import type { Metadata } from "next";

export function buildPageMetadata(params: {
  brandName: string;
  domain: string;
  title: string;
  description: string;
  path: string;
  canonicalUrl?: string;
  imageUrl?: string;
  noIndex?: boolean;
  type?: "website" | "article";
}): Metadata {
  const baseUrl = params.domain.replace(/\/+$/, "");
  const cleanPath = params.path.startsWith("/") ? params.path : `/${params.path}`;
  const canonical = params.canonicalUrl?.trim() || `${baseUrl}${cleanPath}`;
  const ogImage = params.imageUrl
    ? params.imageUrl.startsWith("http")
      ? params.imageUrl
      : `${baseUrl}${params.imageUrl}`
    : `${baseUrl}/images/hero-packaging.jpg`;

  const fullTitle = params.title.includes(params.brandName)
    ? params.title
    : `${params.title} | ${params.brandName}`;

  return {
    title: fullTitle,
    description: params.description,
    alternates: {
      canonical,
    },
    robots: params.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: params.type || "website",
      title: fullTitle,
      description: params.description,
      url: canonical,
      siteName: params.brandName,
      images: [{ url: ogImage, width: 1200, height: 900, alt: params.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: params.description,
      images: [ogImage],
    },
  };
}
