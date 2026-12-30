import crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { mediaAssets } from "@/db/schema";
import { getAdminSession } from "@/lib/auth/session";
import { validateUploadBuffer } from "@/lib/security/upload";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart upload." }, { status: 400 });
  }

  const file = formData.get("file");
  const visibilityRaw = String(formData.get("visibility") || "PUBLIC").toUpperCase();
  const visibility = visibilityRaw === "PRIVATE" ? "PRIVATE" : "PUBLIC";
  const altText = String(formData.get("altText") || "").trim().slice(0, 255);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const validation = validateUploadBuffer(
    file.name,
    buffer,
    visibility === "PUBLIC" ? "PUBLIC_IMAGE" : "PRIVATE_ARTWORK"
  );

  if (!validation.ok || !validation.sanitizedFilename || !validation.detectedMime) {
    return NextResponse.json(
      { error: validation.error || "Unsupported file." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const prefix = visibility === "PUBLIC" ? "img" : "prf";
  const id = `${prefix}_${crypto.randomBytes(12).toString("hex")}`;

  await db.insert(mediaAssets).values({
    id,
    filename: validation.sanitizedFilename,
    mimeType: validation.detectedMime,
    sizeBytes: buffer.length,
    visibility,
    altText,
    data: buffer,
  });

  return NextResponse.json(
    {
      mediaId: id,
      url: visibility === "PUBLIC" ? `/api/media/${id}` : `/api/admin/media/${id}`,
      filename: validation.sanitizedFilename,
      mimeType: validation.detectedMime,
      sizeBytes: buffer.length,
      altText,
      uploadedAt: new Date().toISOString(),
    },
    { status: 201 }
  );
}
