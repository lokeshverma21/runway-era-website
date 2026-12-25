import { cn } from "@/lib/utils";

export function SectionHeading({
  text1,
  text2,
  as: Tag = "h2",
  variant = "sans",
  align = "left",
  showLine = true,
  subtitle,
  className,
}) {
  return (
    <div
      className={cn(
        subtitle ? "flex flex-col gap-2 mb-3" : "inline-flex flex-col gap-2 mb-3",
        align === "center" && "items-center text-center",
        className
      )}
    >
      <div className="inline-flex items-center gap-2.5 uppercase">
        <Tag
          className={cn(
            "tracking-[0.04em] text-foreground-muted",
            variant === "serif" && "font-display font-semibold normal-case text-foreground"
          )}
        >
          {text1}{" "}
          {text2 && (
            <span className={cn(variant === "serif" ? "text-foreground" : "text-foreground font-medium")}>
              {text2}
            </span>
          )}
        </Tag>
        {showLine && (
          <span
            aria-hidden="true"
            className="h-[1px] sm:h-[1.5px] w-8 sm:w-12 bg-border-strong shrink-0"
          />
        )}
      </div>
      {subtitle && (
        <p className="max-w-2xl text-xs sm:text-sm text-foreground-muted leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default SectionHeading;
