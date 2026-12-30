import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "./schema";

declare global {
  var __packagingeverPool: mysql.Pool | undefined;
  var __packagingeverBootstrapPromise: Promise<void> | undefined;
}

function createPool(): mysql.Pool {
  if (process.env.DATABASE_URL) {
    return mysql.createPool({
      uri: process.env.DATABASE_URL,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  return mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "packagingever",
    password: process.env.DB_PASSWORD || "packagingever_dev",
    database: process.env.DB_NAME || "packagingever",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
}

export const pool = globalThis.__packagingeverPool ?? createPool();
if (process.env.NODE_ENV !== "production") {
  globalThis.__packagingeverPool = pool;
}

export const db = drizzle(pool, { schema, mode: "default" });
