import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import Spinner from "./Spinner";

const VARIANT_CLASSES = {
  primary:
    "bg-primary text-primary-foreground border border-primary hover:bg-neutral-800 active:bg-neutral-900",
  secondary:
    "bg-surface-muted text-foreground border border-border hover:border-border-strong",
  outline:
    "bg-transparent text-foreground border border-border-strong hover:bg-primary hover:text-primary-foreground",
  text: "bg-transparent text-foreground border border-transparent underline-offset-4 hover:underline",
};

const SIZE_CLASSES = {
  sm: "px-4 py-2 text-[11px] tracking-[0.08em]",
  md: "px-6 py-3 text-xs tracking-[0.08em]",
  lg: "px-8 py-3.5 text-xs tracking-[0.1em]",
  icon: "h-9 w-9 p-0",
};

const Button = forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    type = "button",
    loading = false,
    disabled = false,
    fullWidth = false,
    className,
    children,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[2px] font-medium uppercase whitespace-nowrap transition-colors duration-200 cursor-pointer",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {loading && <Spinner size="sm" className="text-current" label="Loading" />}
      {children}
    </button>
  );
});

export default Button;
