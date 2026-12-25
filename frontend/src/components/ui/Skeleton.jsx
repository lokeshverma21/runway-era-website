import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-[2px] bg-surface-muted", className)}
      {...props}
    />
  );
}

export function ProductCardSkeleton({ className }) {
  return (
    <div className={cn("flex flex-col gap-3 w-full", className)} aria-hidden="true">
      <Skeleton className="aspect-[3/4] w-full" />
      <div className="flex flex-col gap-2 px-1">
        <Skeleton className="h-3.5 w-3/4" />
        <Skeleton className="h-3.5 w-1/3" />
      </div>
    </div>
  );
}

export default Skeleton;
