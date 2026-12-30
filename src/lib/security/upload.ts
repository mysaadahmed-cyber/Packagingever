export type UploadPurpose = "PUBLIC_IMAGE" | "PRIVATE_ARTWORK";

export interface UploadValidationResult {
  ok: boolean;
  error?: string;
  sanitizedFilename?: string;
  detectedMime?: string;
}

const IMAGE_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ARTWORK_MAX_BYTES = 15 * 1024 * 1024; // 15 MB

const ALLOWED_IMAGE_EXTS = new Set(["png", "jpg", "jpeg", "webp"]);
const ALLOWED_ARTWORK_EXTS = new Set([
  "pdf",
  "ai",
  "eps",
  "svg",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "zip",
]);

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  if (idx === -1) return "";
  return filename.slice(idx + 1).toLowerCase();
}

export function sanitizeFilename(rawName: string): string {
  const base = rawName.split(/[\\/]/).pop() || "upload";
  return base.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 140) || "file";
}

function detectMagicMime(buf: Buffer, ext: string): string | null {
  if (buf.length < 4) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }

  // WebP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  // PDF (also modern Adobe Illustrator .ai files are PDF-compatible)
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    return ext === "ai" ? "application/postscript" : "application/pdf";
  }

  // PostScript / EPS / legacy AI
  if (
    buf.subarray(0, 4).toString("ascii") === "%!PS" ||
    (buf[0] === 0xc5 && buf[1] === 0xd0 && buf[2] === 0xd3 && buf[3] === 0xc6)
  ) {
    return "application/postscript";
  }

  // ZIP: PK\x03\x04
  if (buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05)) {
    return "application/zip";
  }

  // SVG (only permitted for private artwork and strictly scanned against scripts)
  if (ext === "svg") {
    const head = buf.subarray(0, Math.min(buf.length, 4096)).toString("utf8");
    const full = buf.toString("utf8");
    if (
      /<svg[\s>]/i.test(head) &&
      !/<script\b/i.test(full) &&
      !/\bon[a-z]+\s*=/i.test(full) &&
      !/javascript:/i.test(full)
    ) {
      return "image/svg+xml";
    }
  }

  return null;
}

export function validateUploadBuffer(
  filename: string,
  buffer: Buffer,
  purpose: UploadPurpose
): UploadValidationResult {
  const sanitizedFilename = sanitizeFilename(filename);
  const ext = getExtension(sanitizedFilename);
  const maxBytes = purpose === "PUBLIC_IMAGE" ? IMAGE_MAX_BYTES : ARTWORK_MAX_BYTES;

  if (buffer.length === 0) {
    return { ok: false, error: "File is empty." };
  }

  if (buffer.length > maxBytes) {
    return {
      ok: false,
      error: `File exceeds the ${Math.round(maxBytes / (1024 * 1024))} MB limit.`,
    };
  }

  const allowedExts =
    purpose === "PUBLIC_IMAGE" ? ALLOWED_IMAGE_EXTS : ALLOWED_ARTWORK_EXTS;

  if (!allowedExts.has(ext)) {
    return {
      ok: false,
      error:
        purpose === "PUBLIC_IMAGE"
          ? "Only PNG, JPG, and WebP images are allowed."
          : "Allowed artwork formats: PDF, AI, EPS, SVG, PNG, JPG, WebP, or ZIP.",
    };
  }

  const detectedMime = detectMagicMime(buffer, ext);
  if (!detectedMime) {
    return {
      ok: false,
      error: "File content did not match an allowed safe format.",
    };
  }

  if (
    purpose === "PUBLIC_IMAGE" &&
    !["image/png", "image/jpeg", "image/webp"].includes(detectedMime)
  ) {
    return {
      ok: false,
      error: "Image file signature is invalid.",
    };
  }

  return {
    ok: true,
    sanitizedFilename,
    detectedMime,
  };
}
