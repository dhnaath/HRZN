/**
 * URL and image-source validation utilities.
 * Restricts dynamic external links and custom image sources to safe schemes.
 */

const SAFE_RASTER_DATA_IMAGE_RE =
  /^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i;

/**
 * Returns a validated http(s) URL string, or null if the URL uses an unsafe scheme
 * (such as javascript:, data:, or vbscript:) or cannot be parsed.
 */
export function sanitizeHttpUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch {
    // invalid URL
  }
  return null;
}

/**
 * Returns a safe image source URL for <img> tags:
 * - Relative local asset paths starting with "/" (excluding protocol-relative "//")
 * - Valid http:// or https:// URLs
 * - Base64-encoded raster data URLs (png, jpeg, webp, gif, avif)
 */
export function sanitizeImageSrc(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  if (SAFE_RASTER_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed;
  }

  return sanitizeHttpUrl(trimmed);
}
