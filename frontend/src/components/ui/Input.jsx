import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

const Input = forwardRef(function Input(
  {
    label,
    hint,
    error,
    id,
    type = "text",
    className,
    containerClassName,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-medium uppercase tracking-[0.06em] text-foreground"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        type={type}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={cn(
          "w-full rounded-[2px] border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-subtle transition-colors duration-200",
          "border-border hover:border-neutral-400 focus-visible:border-border-strong focus-visible:outline-none",
          "disabled:bg-surface-muted disabled:opacity-60 disabled:cursor-not-allowed",
          error && "border-danger focus-visible:border-danger",
          className
        )}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-xs text-danger" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className="text-xs text-foreground-subtle">
          {hint}
        </p>
      )}
    </div>
  );
});

export default Input;
