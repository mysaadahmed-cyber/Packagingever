import {
  mysqlTable,
  int,
  varchar,
  text,
  longtext,
  boolean,
  timestamp,
  json,
  decimal,
  primaryKey,
  customType,
} from "drizzle-orm/mysql-core";

const longblob = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "longblob";
  },
});

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ProductImage {
  url: string;
  alt: string;
  mediaId?: string;
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface AttachmentRef {
  mediaId: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface StatusHistoryEntry {
  status: string;
  note: string;
  at: string;
  by?: string;
}

export interface SocialLinks {
  linkedin?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
}

export type UserRole = "SUPER_ADMIN" | "ORDER_MANAGER" | "SEO_EDITOR";
export type CategoryType = "INDUSTRY" | "BOX_STYLE" | "MATERIAL";
export type PublishStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type QuoteOrderStatus =
  | "NEW_QUOTE"
  | "QUOTED"
  | "APPROVED"
  | "PROOF_SENT"
  | "IN_PRODUCTION"
  | "QUALITY_CHECK"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 190 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 32 }).$type<UserRole>().notNull().default("SUPER_ADMIN"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const siteSettings = mysqlTable("site_settings", {
  id: int("id").primaryKey(),
  brandName: varchar("brand_name", { length: 120 }).notNull().default("Packagingever"),
  tagline: varchar("tagline", { length: 240 })
    .notNull()
    .default("Custom Printed Packaging & Wholesale Boxes for USA & Canada"),
  domain: varchar("domain", { length: 190 }).notNull().default("https://packagingever.com"),
  phone: varchar("phone", { length: 60 }).notNull().default("+1 (800) 555-0194"),
  whatsapp: varchar("whatsapp", { length: 60 }).notNull().default("+18005550194"),
  email: varchar("email", { length: 190 }).notNull().default("quotes@packagingever.com"),
  usAddress: varchar("us_address", { length: 255 })
    .notNull()
    .default("North America Fulfillment Hub — Chicago, IL, USA"),
  caAddress: varchar("ca_address", { length: 255 })
    .notNull()
    .default("Canada Distribution Center — Mississauga, ON, Canada"),
  defaultCurrency: varchar("default_currency", { length: 8 }).notNull().default("USD"),
  cadRate: decimal("cad_rate", { precision: 8, scale: 4 }).notNull().default("1.3800"),
  announcementText: varchar("announcement_text", { length: 255 })
    .notNull()
    .default("Free Shipping Across USA & Canada • No Die or Plate Charges • Low MOQ from 100 Boxes"),
  turnaroundText: varchar("turnaround_text", { length: 120 })
    .notNull()
    .default("6–10 Business Days"),
  minOrderText: varchar("min_order_text", { length: 120 })
    .notNull()
    .default("Starting at 100 Units"),
  logoUrl: varchar("logo_url", { length: 255 }).notNull().default(""),
  ogImageUrl: varchar("og_image_url", { length: 255 })
    .notNull()
    .default("/images/hero-packaging.jpg"),
  socialLinks: json("social_links").$type<SocialLinks>().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 140 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  type: varchar("type", { length: 24 }).$type<CategoryType>().notNull(),
  shortDescription: text("short_description").notNull(),
  richContent: longtext("rich_content").notNull(),
  heroImageUrl: varchar("hero_image_url", { length: 255 }).notNull(),
  heroImageAlt: varchar("hero_image_alt", { length: 255 }).notNull().default(""),
  showInNav: boolean("show_in_nav").notNull().default(true),
  sortOrder: int("sort_order").notNull().default(0),
  faqs: json("faqs").$type<FaqItem[]>().notNull(),
  aiSummary: text("ai_summary").notNull(),
  metaTitle: varchar("meta_title", { length: 180 }).notNull().default(""),
  metaDescription: varchar("meta_description", { length: 320 }).notNull().default(""),
  canonicalUrl: varchar("canonical_url", { length: 255 }).notNull().default(""),
  noIndex: boolean("no_index").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  sku: varchar("sku", { length: 64 }).notNull(),
  shortDescription: text("short_description").notNull(),
  longDescription: longtext("long_description").notNull(),
  images: json("images").$type<ProductImage[]>().notNull(),
  minOrderQty: int("min_order_qty").notNull().default(100),
  turnaroundDays: varchar("turnaround_days", { length: 64 }).notNull().default("6–10 Business Days"),
  availableStocks: json("available_stocks").$type<string[]>().notNull(),
  availablePrinting: json("available_printing").$type<string[]>().notNull(),
  availableFinishes: json("available_finishes").$type<string[]>().notNull(),
  specTable: json("spec_table").$type<SpecRow[]>().notNull(),
  faqs: json("faqs").$type<FaqItem[]>().notNull(),
  aiKeyFacts: json("ai_key_facts").$type<string[]>().notNull(),
  featured: boolean("featured").notNull().default(false),
  status: varchar("status", { length: 24 }).$type<PublishStatus>().notNull().default("PUBLISHED"),
  metaTitle: varchar("meta_title", { length: 180 }).notNull().default(""),
  metaDescription: varchar("meta_description", { length: 320 }).notNull().default(""),
  canonicalUrl: varchar("canonical_url", { length: 255 }).notNull().default(""),
  noIndex: boolean("no_index").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const productCategories = mysqlTable(
  "product_categories",
  {
    productId: int("product_id").notNull(),
    categoryId: int("category_id").notNull(),
  },
  (table) => [primaryKey({ columns: [table.productId, table.categoryId] })]
);

export const quotesOrders = mysqlTable("quotes_orders", {
  id: int("id").autoincrement().primaryKey(),
  referenceCode: varchar("reference_code", { length: 40 }).notNull().unique(),
  status: varchar("status", { length: 32 })
    .$type<QuoteOrderStatus>()
    .notNull()
    .default("NEW_QUOTE"),
  currency: varchar("currency", { length: 8 }).notNull().default("USD"),
  customerName: varchar("customer_name", { length: 140 }).notNull(),
  customerEmail: varchar("customer_email", { length: 190 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 60 }).notNull().default(""),
  companyName: varchar("company_name", { length: 160 }).notNull().default(""),
  shippingCountry: varchar("shipping_country", { length: 8 }).notNull().default("US"),
  shippingRegion: varchar("shipping_region", { length: 100 }).notNull().default(""),
  productId: int("product_id"),
  productName: varchar("product_name", { length: 180 }).notNull().default("Custom Packaging Box"),
  boxStyle: varchar("box_style", { length: 120 }).notNull(),
  length: decimal("length", { precision: 8, scale: 2 }).notNull(),
  width: decimal("width", { precision: 8, scale: 2 }).notNull(),
  height: decimal("height", { precision: 8, scale: 2 }).notNull(),
  unit: varchar("unit", { length: 8 }).notNull().default("in"),
  quantity: int("quantity").notNull(),
  stockType: varchar("stock_type", { length: 120 }).notNull(),
  printingSide: varchar("printing_side", { length: 120 }).notNull().default("Outside Only (CMYK)"),
  finishes: json("finishes").$type<string[]>().notNull(),
  projectNotes: text("project_notes").notNull(),
  artworkFiles: json("artwork_files").$type<AttachmentRef[]>().notNull(),
  proofFiles: json("proof_files").$type<AttachmentRef[]>().notNull(),
  quotedUnitPrice: decimal("quoted_unit_price", { precision: 10, scale: 4 }),
  quotedTotal: decimal("quoted_total", { precision: 12, scale: 2 }),
  shippingCarrier: varchar("shipping_carrier", { length: 80 }).notNull().default(""),
  trackingNumber: varchar("tracking_number", { length: 120 }).notNull().default(""),
  adminNotes: text("admin_notes").notNull(),
  statusHistory: json("status_history").$type<StatusHistoryEntry[]>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const blogPosts = mysqlTable("blog_posts", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: longtext("content").notNull(),
  coverImageUrl: varchar("cover_image_url", { length: 255 }).notNull(),
  coverAlt: varchar("cover_alt", { length: 255 }).notNull().default(""),
  authorName: varchar("author_name", { length: 120 }).notNull().default("Packaging Engineering Team"),
  tags: json("tags").$type<string[]>().notNull(),
  faqs: json("faqs").$type<FaqItem[]>().notNull(),
  status: varchar("status", { length: 24 }).$type<PublishStatus>().notNull().default("PUBLISHED"),
  metaTitle: varchar("meta_title", { length: 180 }).notNull().default(""),
  metaDescription: varchar("meta_description", { length: 320 }).notNull().default(""),
  canonicalUrl: varchar("canonical_url", { length: 255 }).notNull().default(""),
  publishedAt: timestamp("published_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const redirects = mysqlTable("redirects", {
  id: int("id").autoincrement().primaryKey(),
  sourcePath: varchar("source_path", { length: 255 }).notNull().unique(),
  destinationPath: varchar("destination_path", { length: 255 }).notNull(),
  statusCode: int("status_code").notNull().default(301),
  hits: int("hits").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mediaAssets = mysqlTable("media_assets", {
  id: varchar("id", { length: 40 }).primaryKey(),
  filename: varchar("filename", { length: 220 }).notNull(),
  mimeType: varchar("mime_type", { length: 120 }).notNull(),
  sizeBytes: int("size_bytes").notNull(),
  visibility: varchar("visibility", { length: 16 }).$type<"PUBLIC" | "PRIVATE">().notNull().default("PUBLIC"),
  altText: varchar("alt_text", { length: 255 }).notNull().default(""),
  data: longblob("data").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
