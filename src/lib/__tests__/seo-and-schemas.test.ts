import { describe, expect, it } from "vitest";
import {
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildProductJsonLd,
  safeJsonLd,
} from "@/lib/seo/jsonld";
import { generateLlmsFullTxt, generateLlmsTxt } from "@/lib/seo/llms";
import { quoteSubmitSchema, redirectInputSchema, slugify } from "@/lib/validation/schemas";

describe("Quote & SEO validation schemas", () => {
  it("accepts valid USA/USD and Canada/CAD custom-dimension quote requests", () => {
    const usRes = quoteSubmitSchema.safeParse({
      customerName: "Alex Morgan",
      customerEmail: "alex@example.com",
      shippingCountry: "US",
      currency: "USD",
      boxStyle: "Custom Mailer Boxes",
      length: "10.5",
      width: "8",
      height: "3.5",
      unit: "in",
      quantity: "500",
      stockType: "E-Flute Corrugated (Kraft)",
    });
    expect(usRes.success).toBe(true);

    const caRes = quoteSubmitSchema.safeParse({
      customerName: "Marie Gagnon",
      customerEmail: "marie@atelier.ca",
      shippingCountry: "CA",
      currency: "CAD",
      boxStyle: "Rigid Luxury Boxes",
      length: "20",
      width: "15",
      height: "8",
      unit: "cm",
      quantity: "250",
      stockType: "1200gsm Rigid Chipboard",
    });
    expect(caRes.success).toBe(true);
  });

  it("rejects invalid quote inputs and enforces redirect path rules", () => {
    const badQty = quoteSubmitSchema.safeParse({
      customerName: "Alex",
      customerEmail: "bad-email",
      boxStyle: "Mailer",
      length: 0,
      width: 5,
      height: 5,
      quantity: 10,
      stockType: "SBS",
    });
    expect(badQty.success).toBe(false);

    expect(
      redirectInputSchema.safeParse({
        sourcePath: "/old-box",
        destinationPath: "/products/new-box",
        statusCode: 301,
      }).success
    ).toBe(true);

    expect(
      redirectInputSchema.safeParse({
        sourcePath: "missing-slash",
        destinationPath: "/products/new-box",
        statusCode: 301,
      }).success
    ).toBe(false);

    expect(slugify("Custom Mailer & Gift Boxes (USA)!")).toBe("custom-mailer-gift-boxes-usa");
  });
});

describe("JSON-LD & AI llms.txt generators", () => {
  it("builds valid Organization, Product, FAQPage JSON-LD and escapes script tags", () => {
    const org = buildOrganizationJsonLd({
      brandName: "Packagingever",
      domain: "https://packagingever.com",
      phone: "+1-800-555-0194",
      email: "quotes@packagingever.com",
      logoUrl: "",
      ogImageUrl: "/images/hero-packaging.jpg",
    });
    expect(org["@type"]).toBe("Organization");
    expect(org.areaServed).toHaveLength(2);

    const prod = buildProductJsonLd({
      domain: "https://packagingever.com",
      brandName: "Packagingever",
      name: "Custom Mailer </script><script>alert(1)</script>",
      slug: "custom-mailer",
      sku: "PE-001",
      description: "Custom mailer box",
      images: [{ url: "/images/mailer-boxes.jpg" }],
      availableStocks: ["E-Flute"],
      minOrderQty: 100,
      turnaroundDays: "6–9 Business Days",
    });
    const serialized = safeJsonLd(prod);
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");

    const faq = buildFaqJsonLd([{ question: "Q1?", answer: "A1." }]);
    expect(faq?.["@type"]).toBe("FAQPage");
  });

  it("generates structured llms.txt and llms-full.txt for AI crawlers", () => {
    const input = {
      settings: {
        brandName: "Packagingever",
        tagline: "Custom Boxes USA & Canada",
        domain: "https://packagingever.com",
        phone: "+1 800 555 0194",
        email: "quotes@packagingever.com",
        turnaroundText: "6–10 Business Days",
        minOrderText: "100 Units",
        usAddress: "Chicago, IL",
        caAddress: "Mississauga, ON",
      },
      categories: [
        {
          name: "Cosmetic Boxes",
          slug: "cosmetic-boxes",
          type: "INDUSTRY",
          shortDescription: "Beauty packaging",
          aiSummary: "Custom cosmetic packaging",
        },
      ],
      products: [
        {
          name: "Custom Mailer Boxes",
          slug: "custom-mailer-boxes",
          sku: "PE-001",
          shortDescription: "E-flute mailer",
          minOrderQty: 100,
          turnaroundDays: "6–9 Business Days",
          availableStocks: ["E-Flute"],
          availableFinishes: ["Matte Lamination"],
          aiKeyFacts: ["100% custom dimensions."],
        },
      ],
      posts: [{ title: "Sizing Guide", slug: "sizing-guide", excerpt: "How to measure" }],
    };

    const shortTxt = generateLlmsTxt(input);
    expect(shortTxt).toContain("# Packagingever");
    expect(shortTxt).toContain("United States (USD) & Canada (CAD)");
    expect(shortTxt).toContain("https://packagingever.com/products/custom-mailer-boxes");

    const fullTxt = generateLlmsFullTxt(input);
    expect(fullTxt).toContain("## Custom Mailer Boxes (PE-001)");
    expect(fullTxt).toContain("100% custom dimensions.");
  });
});
