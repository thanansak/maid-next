/**
 * Determine whether a file is an image, PDF, or unknown based on its
 * MIME type, extension, or File object.
 */

export type FileCategory = "image" | "pdf" | "unknown";

const IMAGE_EXTENSIONS = /\.(jpe?g|png|gif|webp|bmp|svg|avif|ico)$/i;
const PDF_EXTENSION = /\.pdf$/i;

const IMAGE_MIMES = /^image\//i;
const PDF_MIME = /^application\/pdf$/i;

/**
 * Detect file category from a URL string or File object.
 */
export function getFileCategory(
  source: string | File | null | undefined,
): FileCategory {
  if (!source) return "unknown";

  // File object — check MIME first, then name
  if (source instanceof File) {
    if (IMAGE_MIMES.test(source.type)) return "image";
    if (PDF_MIME.test(source.type)) return "pdf";
    if (IMAGE_EXTENSIONS.test(source.name)) return "image";
    if (PDF_EXTENSION.test(source.name)) return "pdf";
    return "unknown";
  }

  // String URL — strip query params, then test extension
  if (typeof source !== "string") return "unknown";

  const pathname = source.split("?")[0].split("#")[0];

  if (IMAGE_EXTENSIONS.test(pathname)) return "image";
  if (PDF_EXTENSION.test(pathname)) return "pdf";

  return "unknown";
}

/**
 * Build a preview-ready URL from a FilePond file source.
 *
 * - If it's already a full URL → return as-is
 * - If it's a relative path → prefix with API_BASE
 * - If it's a File / Blob → create an object URL
 */
export function buildPreviewUrl(
  source: string | File | Blob | null | undefined,
  apiBase?: string,
): string | null {
  if (!source) return null;

  if (source instanceof File || source instanceof Blob) {
    return URL.createObjectURL(source);
  }

  if (typeof source === "string") {
    if (source.startsWith("http://") || source.startsWith("https://")) {
      return source;
    }
    if (source.startsWith("blob:")) {
      return source;
    }
    // Relative path → prepend API base
    const base = apiBase || process.env.NEXT_PUBLIC_API_URL || "";
    return `${base}${source.startsWith("/") ? "" : "/"}${source}`;
  }

  return null;
}
