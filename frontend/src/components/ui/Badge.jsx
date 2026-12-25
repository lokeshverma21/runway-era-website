import { cn } from "@/lib/utils";

const VARIANT_CLASSES = {
  default: "bg-surface-muted text-foreground border-border",
  outline: "bg-background/90 text-foreground border-border-strong",
  new: "bg-primary text-primary-foreground border-primary",
  bestseller: "bg-accent-soft text-accent border-accent/40",
  sale: "bg-danger text-white border-danger",
  outOfStock: "bg-neutral-200 text-neutral-700 border-neutral-300",
};

export function Badge({ variant = "default", className, children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[2px] border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] leading-tight whitespace-nowrap",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export default Badge;
