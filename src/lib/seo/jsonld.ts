import type { FaqItem } from "@/db/schema";

export function safeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildOrganizationJsonLd(settings: {
  brandName: string;
  domain: string;
  phone: string;
  email: string;
  logoUrl: string;
  ogImageUrl: string;
  socialLinks?: {
    linkedin?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
}) {
  const baseUrl = settings.domain.replace(/\/+$/, "");
  const sameAs = Object.values(settings.socialLinks || {}).filter(
    (v): v is string => Boolean(v && v.startsWith("http"))
  );

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.brandName,
    url: baseUrl,
    logo: settings.logoUrl
      ? settings.logoUrl.startsWith("http")
        ? settings.logoUrl
        : `${baseUrl}${settings.logoUrl}`
      : `${baseUrl}${settings.ogImageUrl || "/images/hero-packaging.jpg"}`,
    email: settings.email,
    telephone: settings.phone,
    areaServed: [
      { "@type": "Country", name: "United States" },
      { "@type": "Country", name: "Canada" },
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: settings.phone,
        email: settings.email,
        contactType: "sales",
        areaServed: ["US", "CA"],
        availableLanguage: ["English"],
      },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildWebsiteJsonLd(brandName: string, domain: string) {
  const baseUrl = domain.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: brandName,
    url: baseUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(
  domain: string,
  items: Array<{ name: string; path: string }>
) {
  const baseUrl = domain.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}

export function buildProductJsonLd(params: {
  domain: string;
  brandName: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  images: Array<{ url: string }>;
  availableStocks: string[];
  minOrderQty: number;
  turnaroundDays: string;
}) {
  const baseUrl = params.domain.replace(/\/+$/, "");
  const fullUrl = `${baseUrl}/products/${params.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: params.name,
    sku: params.sku,
    description: params.description,
    url: fullUrl,
    image: params.images.map((img) =>
      img.url.startsWith("http") ? img.url : `${baseUrl}${img.url}`
    ),
    brand: {
      "@type": "Brand",
      name: params.brandName,
    },
    material: params.availableStocks.join(", "),
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Minimum Order Quantity",
        value: `${params.minOrderQty} units`,
      },
      {
        "@type": "PropertyValue",
        name: "Turnaround Time",
        value: params.turnaroundDays,
      },
      {
        "@type": "PropertyValue",
        name: "Sizing",
        value: "100% Custom Dimensions (L × W × H)",
      },
      {
        "@type": "PropertyValue",
        name: "Service Regions",
        value: "United States (USD) & Canada (CAD)",
      },
    ],
    offers: {
      "@type": "Offer",
      url: `${baseUrl}/quote?product=${encodeURIComponent(params.slug)}`,
      priceCurrency: "USD",
      availability: "https://schema.org/MadeToOrder",
      eligibleRegion: ["US", "CA"],
      eligibleQuantity: {
        "@type": "QuantitativeValue",
        minValue: params.minOrderQty,
        unitCode: "C62",
      },
    },
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  if (!faqs || faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildArticleJsonLd(params: {
  domain: string;
  brandName: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string;
  authorName: string;
  publishedAt: Date | string;
  updatedAt: Date | string;
}) {
  const baseUrl = params.domain.replace(/\/+$/, "");
  const imgUrl = params.coverImageUrl.startsWith("http")
    ? params.coverImageUrl
    : `${baseUrl}${params.coverImageUrl}`;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.excerpt,
    image: imgUrl,
    url: `${baseUrl}/blog/${params.slug}`,
    datePublished: new Date(params.publishedAt).toISOString(),
    dateModified: new Date(params.updatedAt).toISOString(),
    author: {
      "@type": "Organization",
      name: params.authorName || params.brandName,
    },
    publisher: {
      "@type": "Organization",
      name: params.brandName,
    },
  };
}
