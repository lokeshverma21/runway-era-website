import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { EASE_EDITORIAL } from "@/components/animations/motionPresets";

/**
 * Adapted from Aceternity UI Hover Effect for React + Vite + JS/JSX.
 * Restyled to match Runway Era's sharp editorial aesthetic for featured collections.
 */
export function CardHoverEffect({ items = [], className }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const layoutGroupId = useId();

  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3", className)}>
      {items.map((item, idx) => {
        const key = item.id || item.link || item.title || idx;
        const inner = (
          <div className="relative z-10 h-full w-full overflow-hidden rounded-[2px] border border-border bg-background p-6 transition-colors duration-200 group-hover:border-border-strong">
            {item.title && (
              <h3 className="text-base font-medium tracking-wide text-foreground">
                {item.title}
              </h3>
            )}
            {item.description && (
              <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                {item.description}
              </p>
            )}
            {item.content}
          </div>
        );

        const sharedProps = {
          className: "group relative block h-full w-full p-2 focus-visible:outline-2 focus-visible:outline-foreground",
          onMouseEnter: () => setHoveredIndex(idx),
          onMouseLeave: () => setHoveredIndex(null),
          onFocus: () => setHoveredIndex(idx),
          onBlur: () => setHoveredIndex(null),
        };

        const highlight = (
          <AnimatePresence>
            {hoveredIndex === idx && (
              <motion.span
                layoutId={`card-hover-${layoutGroupId}`}
                aria-hidden="true"
                className="absolute inset-0 block h-full w-full rounded-[2px] bg-surface-muted"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.16, ease: EASE_EDITORIAL } }}
                exit={{ opacity: 0, transition: { duration: 0.16, delay: 0.08 } }}
              />
            )}
          </AnimatePresence>
        );

        if (item.link) {
          return (
            <Link key={key} to={item.link} {...sharedProps}>
              {highlight}
              {inner}
            </Link>
          );
        }

        return (
          <div key={key} {...sharedProps}>
            {highlight}
            {inner}
          </div>
        );
      })}
    </div>
  );
}

export default CardHoverEffect;
