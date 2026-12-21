/**
 * Convert a File object to a base64 data URL string.
 *
 * @example
 * ```ts
 * const base64 = await fileToBase64(file);
 * // "data:image/png;base64,iVBOR..."
 * ```
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Download a file from a URL with a specific filename.
 * Uses the Next.js proxy route `/api/download` to bypass CORS restrictions.
 *
 * The proxy fetches the file server-side and returns it with
 * a `Content-Disposition: attachment` header for proper download behavior.
 */
export function downloadFile(url: string, filename: string): void {
  const params = new URLSearchParams({ url, name: filename });
  const downloadUrl = `/api/download?${params.toString()}`;

  // Use a hidden link to trigger native browser download
  const a = document.createElement("a");
  a.href = downloadUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
