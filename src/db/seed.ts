import { ensureDatabaseReady } from "./bootstrap";
import { pool } from "./index";

async function main() {
  console.log("Bootstrapping Packagingever MySQL schema and seed catalog...");
  await ensureDatabaseReady();
  console.log("Done! Tables and starter catalog are ready.");
  await pool.end();
}

main().catch((err) => {
  console.error("Bootstrap failed:", err);
  process.exit(1);
});
