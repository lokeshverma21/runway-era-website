import { cn } from "@/lib/utils";

const SIZE_CLASSES = {
  sm: "h-4 w-4 border-2",
  md: "h-7 w-7 border-[3px]",
  lg: "h-10 w-10 border-[3px]",
};

export function Spinner({ size = "md", label = "Loading...", className }) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        "inline-block animate-spin rounded-full border-solid border-current border-r-transparent align-[-0.125em] text-foreground",
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
    >
      <span className="sr-only">{label}</span>
    </span>
  );
}

export default Spinner;
