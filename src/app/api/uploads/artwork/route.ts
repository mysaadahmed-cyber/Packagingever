import crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { mediaAssets } from "@/db/schema";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { validateUploadBuffer } from "@/lib/security/upload";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`artwork-upload:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit reached. Please try again shortly." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const validation = validateUploadBuffer(file.name, buffer, "PRIVATE_ARTWORK");
  if (!validation.ok || !validation.sanitizedFilename || !validation.detectedMime) {
    return NextResponse.json(
      { error: validation.error || "Unsupported file." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const id = `art_${crypto.randomBytes(12).toString("hex")}`;

  await db.insert(mediaAssets).values({
    id,
    filename: validation.sanitizedFilename,
    mimeType: validation.detectedMime,
    sizeBytes: buffer.length,
    visibility: "PRIVATE",
    altText: "",
    data: buffer,
  });

  return NextResponse.json(
    {
      mediaId: id,
      filename: validation.sanitizedFilename,
      mimeType: validation.detectedMime,
      sizeBytes: buffer.length,
      uploadedAt: new Date().toISOString(),
    },
    { status: 201 }
  );
}
