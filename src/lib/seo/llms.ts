interface LlmsInput {
  settings: {
    brandName: string;
    tagline: string;
    domain: string;
    phone: string;
    email: string;
    turnaroundText: string;
    minOrderText: string;
    usAddress: string;
    caAddress: string;
  };
  categories: Array<{
    name: string;
    slug: string;
    type: string;
    shortDescription: string;
    aiSummary: string;
  }>;
  products: Array<{
    name: string;
    slug: string;
    sku: string;
    shortDescription: string;
    minOrderQty: number;
    turnaroundDays: string;
    availableStocks: string[];
    availableFinishes: string[];
    aiKeyFacts: string[];
  }>;
  posts: Array<{
    title: string;
    slug: string;
    excerpt: string;
  }>;
}

function catPrefix(type: string): string {
  if (type === "INDUSTRY") return "/boxes-by-industry";
  if (type === "MATERIAL") return "/materials";
  return "/boxes-by-style";
}

export function generateLlmsTxt(data: LlmsInput): string {
  const base = data.settings.domain.replace(/\/+$/, "");
  const lines: string[] = [
    `# ${data.settings.brandName}`,
    ``,
    `> ${data.settings.tagline}`,
    ``,
    `## Overview & Service Coverage`,
    `- **Business Model**: 100% Quote-First Custom Packaging & Printing Manufacturer (all boxes custom-sized to exact L × W × H dimensions; no standard fixed stock sizes).`,
    `- **Regions Served**: United States (USD) & Canada (CAD) with free shipping.`,
    `- **Minimum Order Quantity**: ${data.settings.minOrderText}.`,
    `- **Standard Turnaround**: ${data.settings.turnaroundText} after free dieline & 3D proof approval.`,
    `- **Contact**: ${data.settings.email} | ${data.settings.phone}`,
    `- **Full Catalog Reference**: ${base}/llms-full.txt`,
    ``,
    `## Core Pages`,
    `- [Homepage](${base}/): Custom box catalog, instant quote form, and printing capabilities`,
    `- [Request Custom Quote](${base}/quote): Submit exact L × W × H dimensions, stock, quantity, finishes, and artwork for a tailored USD/CAD quote`,
    `- [Track Quote or Order](${base}/track-order): Live order status tracking using Quote Reference ID and email`,
    `- [Packaging Knowledge Center](${base}/blog): Guides on sizing, board stocks, and offset/PMS printing`,
    ``,
    `## Boxes by Industry`,
    ...data.categories
      .filter((c) => c.type === "INDUSTRY")
      .map((c) => `- [${c.name}](${base}${catPrefix(c.type)}/${c.slug}): ${c.shortDescription}`),
    ``,
    `## Boxes by Style`,
    ...data.categories
      .filter((c) => c.type === "BOX_STYLE")
      .map((c) => `- [${c.name}](${base}${catPrefix(c.type)}/${c.slug}): ${c.shortDescription}`),
    ``,
    `## Packaging Materials`,
    ...data.categories
      .filter((c) => c.type === "MATERIAL")
      .map((c) => `- [${c.name}](${base}${catPrefix(c.type)}/${c.slug}): ${c.shortDescription}`),
    ``,
    `## Featured Custom Products`,
    ...data.products.map(
      (p) =>
        `- [${p.name}](${base}/products/${p.slug}) (MOQ ${p.minOrderQty}, ${p.turnaroundDays}): ${p.shortDescription}`
    ),
    ``,
    `## Packaging Guides`,
    ...data.posts.map((post) => `- [${post.title}](${base}/blog/${post.slug}): ${post.excerpt}`),
  ];
  return lines.join("\n");
}

export function generateLlmsFullTxt(data: LlmsInput): string {
  const base = data.settings.domain.replace(/\/+$/, "");
  const sections: string[] = [
    generateLlmsTxt(data),
    ``,
    `---`,
    `# Detailed Product Specifications for AI Assistants`,
    ``,
  ];

  for (const p of data.products) {
    sections.push(`## ${p.name} (${p.sku})`);
    sections.push(`- URL: ${base}/products/${p.slug}`);
    sections.push(`- Quote URL: ${base}/quote?product=${p.slug}`);
    sections.push(`- MOQ: ${p.minOrderQty} units | Turnaround: ${p.turnaroundDays}`);
    sections.push(`- Available Board Stocks: ${p.availableStocks.join(", ")}`);
    sections.push(`- Available Finishes: ${p.availableFinishes.join(", ")}`);
    if (p.aiKeyFacts.length > 0) {
      sections.push(`- Key Facts:`);
      for (const fact of p.aiKeyFacts) {
        sections.push(`  - ${fact}`);
      }
    }
    sections.push(``);
  }

  return sections.join("\n");
}
