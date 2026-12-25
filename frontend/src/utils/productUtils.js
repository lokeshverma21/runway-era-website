const NEW_PRODUCT_WINDOW_DAYS = 30;

export function isProductNew(product) {
  if (!product?.createdAt) return false;
  const createdMs = Date.parse(product.createdAt);
  if (Number.isNaN(createdMs)) return false;
  const ageDays = (Date.now() - createdMs) / (1000 * 60 * 60 * 24);
  return ageDays >= 0 && ageDays <= NEW_PRODUCT_WINDOW_DAYS;
}

export function formatMoney(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0.00";
  return num.toFixed(2);
}

export function getProductTime(product) {
  if (!product?.createdAt) return 0;
  const ms = Date.parse(product.createdAt);
  return Number.isNaN(ms) ? 0 : ms;
}
