/**
 * Inserts Cloudinary automatic format (WebP/AVIF), quality, and width transforms
 * when a URL belongs to res.cloudinary.com. Leaves all other URLs untouched.
 */
export function optimizeCloudinaryUrl(url, { width = 800, quality = "auto", format = "auto" } = {}) {
  if (typeof url !== "string" || !url.includes("res.cloudinary.com") || !url.includes("/image/upload/")) {
    return url;
  }

  // Avoid duplicating transforms if already present
  if (/\/image\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(url)) {
    return url;
  }

  const transforms = [`f_${format}`, `q_${quality}`, width ? `w_${width}` : null, "c_limit"]
    .filter(Boolean)
    .join(",");

  return url.replace("/image/upload/", `/image/upload/${transforms}/`);
}
