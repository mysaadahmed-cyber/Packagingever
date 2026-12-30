import { z } from "zod";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 150);
}

export const faqItemSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(2000),
});

export const specRowSchema = z.object({
  label: z.string().trim().min(1).max(120),
  value: z.string().trim().min(1).max(400),
});

export const productImageSchema = z.object({
  url: z.string().trim().min(1).max(500),
  alt: z.string().trim().min(2).max(255),
  mediaId: z.string().trim().max(40).optional(),
});

export const attachmentRefSchema = z.object({
  mediaId: z.string().trim().min(4).max(40),
  filename: z.string().trim().min(1).max(220),
  mimeType: z.string().trim().min(1).max(120),
  sizeBytes: z.number().int().positive(),
  uploadedAt: z.string().trim(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(190),
  password: z.string().min(6).max(128),
});

export const quoteSubmitSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name.").max(140),
  customerEmail: z.string().trim().email("Please enter a valid email address.").max(190),
  customerPhone: z.string().trim().max(60).optional().default(""),
  companyName: z.string().trim().max(160).optional().default(""),
  shippingCountry: z.enum(["US", "CA"]).default("US"),
  shippingRegion: z.string().trim().max(100).optional().default(""),
  currency: z.enum(["USD", "CAD"]).default("USD"),
  productId: z.number().int().positive().nullable().optional(),
  productName: z.string().trim().min(2).max(180).default("Custom Packaging Box"),
  boxStyle: z.string().trim().min(2).max(120),
  length: z.coerce.number().positive("Length must be greater than 0.").max(200),
  width: z.coerce.number().positive("Width must be greater than 0.").max(200),
  height: z.coerce.number().positive("Height must be greater than 0.").max(200),
  unit: z.enum(["in", "cm", "mm"]).default("in"),
  quantity: z.coerce.number().int().min(50, "Minimum quote quantity is 50 units.").max(1000000),
  stockType: z.string().trim().min(2).max(120),
  printingSide: z.string().trim().min(2).max(120).default("Outside Only (CMYK)"),
  finishes: z.array(z.string().trim().max(80)).max(12).default([]),
  projectNotes: z.string().trim().max(3000).optional().default(""),
  artworkFiles: z.array(attachmentRefSchema).max(5).default([]),
  websiteHoneypot: z.string().max(0).optional().default(""),
});

export const quoteAdminUpdateSchema = z.object({
  status: z
    .enum([
      "NEW_QUOTE",
      "QUOTED",
      "APPROVED",
      "PROOF_SENT",
      "IN_PRODUCTION",
      "QUALITY_CHECK",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ])
    .optional(),
  currency: z.enum(["USD", "CAD"]).optional(),
  quotedUnitPrice: z.coerce.number().nonnegative().nullable().optional(),
  quotedTotal: z.coerce.number().nonnegative().nullable().optional(),
  shippingCarrier: z.string().trim().max(80).optional(),
  trackingNumber: z.string().trim().max(120).optional(),
  adminNotes: z.string().trim().max(4000).optional(),
  statusNote: z.string().trim().max(400).optional(),
  proofFiles: z.array(attachmentRefSchema).max(10).optional(),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(3).max(160),
  slug: z.string().trim().min(2).max(180).optional(),
  sku: z.string().trim().min(2).max(64),
  shortDescription: z.string().trim().min(10).max(1000),
  longDescription: z.string().trim().min(10).max(20000),
  images: z.array(productImageSchema).min(1, "At least one product image with alt text is required.").max(10),
  minOrderQty: z.coerce.number().int().min(1).max(100000).default(100),
  turnaroundDays: z.string().trim().min(2).max(64).default("6–10 Business Days"),
  availableStocks: z.array(z.string().trim().min(1)).min(1),
  availablePrinting: z.array(z.string().trim().min(1)).min(1),
  availableFinishes: z.array(z.string().trim().min(1)).default([]),
  specTable: z.array(specRowSchema).default([]),
  faqs: z.array(faqItemSchema).default([]),
  aiKeyFacts: z.array(z.string().trim().min(5).max(300)).default([]),
  featured: z.boolean().default(false),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
  categoryIds: z.array(z.coerce.number().int().positive()).default([]),
  metaTitle: z.string().trim().max(180).default(""),
  metaDescription: z.string().trim().max(320).default(""),
  canonicalUrl: z.string().trim().max(255).default(""),
  noIndex: z.boolean().default(false),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().min(2).max(160).optional(),
  type: z.enum(["INDUSTRY", "BOX_STYLE", "MATERIAL"]),
  shortDescription: z.string().trim().min(10).max(1000),
  richContent: z.string().trim().min(10).max(20000),
  heroImageUrl: z.string().trim().min(1).max(255),
  heroImageAlt: z.string().trim().min(2).max(255),
  showInNav: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  faqs: z.array(faqItemSchema).default([]),
  aiSummary: z.string().trim().max(1500).default(""),
  metaTitle: z.string().trim().max(180).default(""),
  metaDescription: z.string().trim().max(320).default(""),
  canonicalUrl: z.string().trim().max(255).default(""),
  noIndex: z.boolean().default(false),
});

export const blogPostInputSchema = z.object({
  title: z.string().trim().min(5).max(200),
  slug: z.string().trim().min(2).max(200).optional(),
  excerpt: z.string().trim().min(10).max(600),
  content: z.string().trim().min(20).max(40000),
  coverImageUrl: z.string().trim().min(1).max(255),
  coverAlt: z.string().trim().min(2).max(255),
  authorName: z.string().trim().min(2).max(120).default("Packaging Engineering Team"),
  tags: z.array(z.string().trim().min(1).max(40)).default([]),
  faqs: z.array(faqItemSchema).default([]),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
  metaTitle: z.string().trim().max(180).default(""),
  metaDescription: z.string().trim().max(320).default(""),
  canonicalUrl: z.string().trim().max(255).default(""),
});

export const redirectInputSchema = z.object({
  sourcePath: z
    .string()
    .trim()
    .min(2)
    .max(255)
    .refine((v) => v.startsWith("/"), "Source path must start with '/'."),
  destinationPath: z
    .string()
    .trim()
    .min(1)
    .max(255)
    .refine(
      (v) => v.startsWith("/") || v.startsWith("https://"),
      "Destination must start with '/' or 'https://'."
    ),
  statusCode: z.coerce.number().int().refine((v) => v === 301 || v === 302, "Must be 301 or 302."),
});

export const siteSettingsInputSchema = z.object({
  brandName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(5).max(240),
  domain: z.string().trim().url("Domain must be a valid URL (e.g. https://yourdomain.com)."),
  phone: z.string().trim().min(5).max(60),
  whatsapp: z.string().trim().max(60).default(""),
  email: z.string().trim().email().max(190),
  usAddress: z.string().trim().max(255).default(""),
  caAddress: z.string().trim().max(255).default(""),
  defaultCurrency: z.enum(["USD", "CAD"]).default("USD"),
  cadRate: z.coerce.number().min(0.5).max(3.0).default(1.38),
  announcementText: z.string().trim().max(255).default(""),
  turnaroundText: z.string().trim().max(120).default("6–10 Business Days"),
  minOrderText: z.string().trim().max(120).default("Starting at 100 Units"),
  logoUrl: z.string().trim().max(255).default(""),
  ogImageUrl: z.string().trim().max(255).default("/images/hero-packaging.jpg"),
  socialLinks: z
    .object({
      linkedin: z.string().trim().max(255).optional(),
      instagram: z.string().trim().max(255).optional(),
      facebook: z.string().trim().max(255).optional(),
      youtube: z.string().trim().max(255).optional(),
    })
    .default({}),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6).max(128),
  newPassword: z
    .string()
    .min(10, "New password must be at least 10 characters.")
    .max(128),
});
