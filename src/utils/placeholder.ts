import { apiService } from "@/services/api";

/**
 * Placeholder image utilities
 * Provides fallback images when product images are not available
 */

export function resolveAssetUrl(path?: string | null): string | null {
  if (!path?.trim()) {
    return null;
  }

  const apiBase = apiService.getBaseUrl();

  try {
    const apiOrigin = new URL(apiBase).origin;

    if (path.startsWith("http://") || path.startsWith("https://")) {
      const parsed = new URL(path);
      if (
        parsed.hostname === "localhost" ||
        parsed.hostname === "127.0.0.1" ||
        parsed.hostname === "0.0.0.0"
      ) {
        return `${apiOrigin}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
      return parsed.toString();
    }

    if (path.startsWith("data:")) {
      return path;
    }

    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${apiOrigin}${normalizedPath}`;
  } catch {
    return path;
  }
}

/**
 * Generate a simple SVG placeholder with product initial
 */
export function generatePlaceholderSvg(
  text: string = "?",
  size: number = 200,
): string {
  const initial = text.charAt(0).toUpperCase();

  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="#f3f4f6"/>
      <text 
        x="50%" 
        y="50%" 
        font-family="system-ui, -apple-system, sans-serif" 
        font-size="${size * 0.4}" 
        fill="#9ca3af" 
        text-anchor="middle" 
        dominant-baseline="middle"
      >${initial}</text>
    </svg>
  `;

  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

/**
 * Default placeholder image (gray box with image icon)
 */
const DEFAULT_PLACEHOLDER_SVG = `
  <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
    <rect width="200" height="200" fill="#f3f4f6"/>
    <g transform="translate(60, 60)">
      <path d="M80 20H20a10 10 0 0 0-10 10v60a10 10 0 0 0 10 10h60a10 10 0 0 0 10-10V30a10 10 0 0 0-10-10zM20 80V30h60v50H20z" fill="#9ca3af"/>
      <circle cx="35" cy="45" r="8" fill="#9ca3af"/>
      <path d="M75 70L60 55l-15 15-10-10L20 75v5h60v-10z" fill="#9ca3af"/>
    </g>
  </svg>
`;

export const DEFAULT_PLACEHOLDER = `data:image/svg+xml;base64,${btoa(DEFAULT_PLACEHOLDER_SVG)}`;

/**
 * Get placeholder image for a product
 */
export function getProductPlaceholder(
  productName?: string,
  customPlaceholderUrl?: string | null,
): string {
  const resolvedCustomPlaceholder = resolveAssetUrl(customPlaceholderUrl);
  if (resolvedCustomPlaceholder) {
    return resolvedCustomPlaceholder;
  }

  if (productName) {
    return generatePlaceholderSvg(productName, 200);
  }
  return DEFAULT_PLACEHOLDER;
}
