import { NextResponse } from "next/server";
import { searchCatalog } from "@/lib/data/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ products: [], categories: [], posts: [] });
  }
  const results = await searchCatalog(q);
  return NextResponse.json(results);
}
