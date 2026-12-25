import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import Badge from "@/components/ui/Badge";
import { optimizeCloudinaryUrl } from "@/utils/imageUtils";

/**
 * Reusable Runway Era ProductCard built on actual backend product data.
 * Backward-compatible with existing props: { id, productImage, productName, price }.
 * Optional enhancement props: originalPrice, bestseller, isNew, outOfStock,
 * category, onQuickView, wishlistSlot (only renders if caller passes real handler).
 */
export function ProductCard({
  id,
  productImage,
  productName,
  price,
  originalPrice,
  bestseller = false,
  isNew = false,
  outOfStock = false,
  category,
  onQuickView,
  wishlistSlot,
  className,
}) {
  const currency = useSelector((state) => state.currency?.currency ?? "$");
  const hasDiscount =
    typeof originalPrice === "number" &&
    typeof price === "number" &&
    originalPrice > price;

  const badgeLabel = outOfStock
    ? { variant: "outOfStock", text: "Out of stock" }
    : hasDiscount
      ? { variant: "sale", text: "Sale" }
      : isNew
        ? { variant: "new", text: "New" }
        : bestseller
          ? { variant: "bestseller", text: "Bestseller" }
          : null;

  const formatPrice = (value) => {
    if (value === undefined || value === null || value === "") return "";
    const num = Number(value);
    return Number.isFinite(num) ? (Number.isInteger(num) ? num : num.toFixed(2)) : value;
  };

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-[2px] border border-border bg-background text-foreground transition-all duration-300",
        "hover:border-neutral-300 hover:shadow-editorial-hover",
        className
      )}
    >
      <div className="relative overflow-hidden bg-surface-muted aspect-[3/4]">
        <Link
          to={id ? `/product/${id}` : "#"}
          className="block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground"
          aria-label={productName ? `View ${productName}` : "View product"}
        >
          {productImage ? (
            <img
              src={optimizeCloudinaryUrl(productImage, { width: 640 })}
              alt={productName || "Product image"}
              loading="lazy"
              decoding="async"
              className={cn(
                "h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]",
                outOfStock && "opacity-70"
              )}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-surface-muted text-xs uppercase tracking-[0.08em] text-foreground-subtle">
              No image
            </div>
          )}
        </Link>

        {badgeLabel && (
          <div className="pointer-events-none absolute top-2.5 left-2.5 z-10">
            <Badge variant={badgeLabel.variant}>{badgeLabel.text}</Badge>
          </div>
        )}

        {wishlistSlot && (
          <div className="absolute top-2.5 right-2.5 z-10">{wishlistSlot}</div>
        )}

        {onQuickView && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(id);
            }}
            aria-label={`Quick view ${productName || "product"}`}
            className="absolute inset-x-2.5 bottom-2.5 z-10 inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-border bg-background/95 py-2 text-[11px] font-medium uppercase tracking-[0.08em] text-foreground opacity-0 transition-opacity duration-200 hover:border-border-strong group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Quick View
          </button>
        )}
      </div>

      <Link
        to={id ? `/product/${id}` : "#"}
        className="flex flex-1 flex-col gap-1 p-3.5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground"
      >
        {category && (
          <span className="text-[10px] uppercase tracking-[0.1em] text-foreground-subtle">
            {category}
          </span>
        )}
        <p className="text-sm font-medium leading-snug text-foreground line-clamp-2">
          {productName}
        </p>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-sm font-semibold text-foreground">
            {currency}
            {formatPrice(price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-foreground-subtle line-through">
              {currency}
              {formatPrice(originalPrice)}
            </span>
          )}
        </div>
      </Link>
    </article>
  );
}

export default ProductCard;
