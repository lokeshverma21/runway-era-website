import { cn } from "@/lib/utils";

export function Divider({
  orientation = "horizontal",
  label,
  className,
}) {
  if (orientation === "vertical") {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        className={cn("inline-block h-full w-px bg-border", className)}
      />
    );
  }

  if (label) {
    return (
      <div
        role="separator"
        className={cn("flex items-center gap-3 text-[11px] uppercase tracking-[0.12em] text-foreground-subtle", className)}
      >
        <span className="h-px flex-1 bg-border" />
        <span>{label}</span>
        <span className="h-px flex-1 bg-border" />
      </div>
    );
  }

  return <hr className={cn("h-px w-full border-0 bg-border", className)} />;
}

export default Divider;
