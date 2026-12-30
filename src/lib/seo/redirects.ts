import { eq, sql } from "drizzle-orm";
import { permanentRedirect, redirect } from "next/navigation";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { redirects } from "@/db/schema";

export async function checkAndApplyRedirect(sourcePath: string): Promise<void> {
  await ensureDatabaseReady();
  const rows = await db
    .select()
    .from(redirects)
    .where(eq(redirects.sourcePath, sourcePath))
    .limit(1);

  const match = rows[0];
  if (!match) return;

  await db
    .update(redirects)
    .set({ hits: sql`${redirects.hits} + 1` })
    .where(eq(redirects.id, match.id));

  if (match.statusCode === 301) {
    permanentRedirect(match.destinationPath);
  }
  redirect(match.destinationPath);
}
