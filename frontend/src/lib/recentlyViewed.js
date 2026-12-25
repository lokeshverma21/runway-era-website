const STORAGE_KEY = "runway_era_recently_viewed";
const MAX_ITEMS = 6;

export function getRecentlyViewedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewedId(productId) {
  if (!productId || typeof productId !== "string") return [];
  const existing = getRecentlyViewedIds().filter((id) => id !== productId);
  const updated = [productId, ...existing].slice(0, MAX_ITEMS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
  return updated;
}
