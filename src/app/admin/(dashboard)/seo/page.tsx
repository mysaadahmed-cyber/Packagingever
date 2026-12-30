import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { redirects } from "@/db/schema";
import { SeoCenterClient } from "@/components/admin/SeoCenterClient";
import { runSeoHealthAudit } from "@/lib/data/queries";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  await ensureDatabaseReady();
  const [audit, redirectRows] = await Promise.all([
    runSeoHealthAudit(),
    db.select().from(redirects).orderBy(desc(redirects.createdAt)),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#0F2922]">
          SEO &amp; AI Optimization Center
        </h1>
        <p className="mt-1 text-sm text-[#525753]">
          Monitor Google &amp; AI Search readiness, inspect live sitemaps &amp; llms.txt feeds, and
          manage 301 redirects.
        </p>
      </div>
      <SeoCenterClient
        auditScore={audit.score}
        checkedCount={audit.checkedCount}
        issues={audit.issues}
        initialRedirects={redirectRows}
      />
    </div>
  );
}
