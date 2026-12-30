import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { quotesOrders } from "@/db/schema";
import { OrdersCrmManager } from "@/components/admin/OrdersCrmManager";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  await ensureDatabaseReady();
  const rows = await db
    .select()
    .from(quotesOrders)
    .orderBy(desc(quotesOrders.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#0F2922]">
          Quotes &amp; Orders CRM
        </h1>
        <p className="mt-1 text-sm text-[#525753]">
          Review custom box specs, download customer artwork, enter USD/CAD pricing, upload 3D
          dieline proofs, and update live shipping tracking.
        </p>
      </div>
      <OrdersCrmManager initialOrders={rows} />
    </div>
  );
}
