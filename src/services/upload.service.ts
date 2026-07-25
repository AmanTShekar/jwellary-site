import { writeFile, mkdir } from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const EXT_WHITELIST = new Set(["png", "jpg", "jpeg", "webp"]);
const MAX_SIZE = 10 * 1024 * 1024;

// Magic bytes for image MIME validation
const MAGIC_BYTES: Record<string, Uint8Array[]> = {
  "image/png": [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
  "image/jpeg": [
    new Uint8Array([0xff, 0xd8, 0xff, 0xe0]),
    new Uint8Array([0xff, 0xd8, 0xff, 0xe1]),
    new Uint8Array([0xff, 0xd8, 0xff, 0xe2]),
  ],
  "image/webp": [new Uint8Array([0x52, 0x49, 0x46, 0x46])], // "RIFF"
};

function bytesMatch(buf: Uint8Array, magic: Uint8Array): boolean {
  if (buf.length < magic.length) return false;
  return magic.every((b, i) => buf[i] === b);
}

function validateMagicBytes(buf: Uint8Array, mimeType: string): boolean {
  const signatures = MAGIC_BYTES[mimeType];
  if (!signatures) return false;
  return signatures.some((sig) => bytesMatch(buf, sig));
}

export async function saveUploadFile(file: File): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Only PNG, JPEG, and WEBP images are allowed");
  }

  if (file.size > MAX_SIZE) {
    throw new Error("File exceeds 10MB limit");
  }

  if (file.size === 0) {
    throw new Error("File is empty");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });

  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  if (!EXT_WHITELIST.has(ext)) {
    throw new Error("Invalid file extension");
  }

  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const filepath = path.resolve(UPLOAD_DIR, filename);

  // Ensure the resolved path is still inside UPLOAD_DIR (path traversal prevention)
  if (!filepath.startsWith(path.resolve(UPLOAD_DIR))) {
    throw new Error("Invalid file path");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // Validate magic bytes match the declared MIME type
  if (!validateMagicBytes(new Uint8Array(buffer), file.type)) {
    throw new Error("File content does not match declared type");
  }

  await writeFile(filepath, buffer);

  return `/uploads/${filename}`;
}

export function publicPathToUrl(relativePath: string): string {
  return relativePath;
}
