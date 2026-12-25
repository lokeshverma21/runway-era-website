import { memo } from "react";

const STYLES = {
  "Order Placed": "border-stone-300 bg-stone-100 text-stone-800",
  Shipped: "border-amber-200 bg-amber-50 text-amber-800",
  Delivered: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Cancelled: "border-red-200 bg-red-50 text-red-800",
  Paid: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Done: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Pending: "border-amber-200 bg-amber-50 text-amber-800",
  Bestseller: "border-accent/40 bg-accent-soft text-accent",
  default: "border-border bg-surface-muted text-foreground-muted",
};

function StatusBadge({ label, className = "" }) {
  const style = STYLES[label] || STYLES.default;
  return (
    <span
      className={`inline-flex items-center rounded-[2px] border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] whitespace-nowrap ${style} ${className}`}
    >
      {label}
    </span>
  );
}

export default memo(StatusBadge);
