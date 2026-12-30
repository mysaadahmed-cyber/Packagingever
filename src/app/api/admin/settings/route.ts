import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { siteSettings } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";
import { siteSettingsInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureDatabaseReady();
  const rows = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1);
  return NextResponse.json({ settings: rows[0] });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = siteSettingsInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid brand settings." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const data = parsed.data;
  await db
    .update(siteSettings)
    .set({
      brandName: data.brandName,
      tagline: data.tagline,
      domain: data.domain.replace(/\/+$/, ""),
      phone: data.phone,
      whatsapp: data.whatsapp,
      email: data.email,
      usAddress: data.usAddress,
      caAddress: data.caAddress,
      defaultCurrency: data.defaultCurrency,
      cadRate: data.cadRate.toFixed(4),
      announcementText: data.announcementText,
      turnaroundText: data.turnaroundText,
      minOrderText: data.minOrderText,
      logoUrl: data.logoUrl,
      ogImageUrl: data.ogImageUrl,
      socialLinks: data.socialLinks,
    })
    .where(eq(siteSettings.id, 1));

  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");

  return NextResponse.json({ ok: true });
}
