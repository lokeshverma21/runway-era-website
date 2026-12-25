import { useEffect } from "react";
import { motion, stagger, useAnimate } from "motion/react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Adapted from Aceternity UI Text Generate Effect for React + Vite + JS/JSX.
 * Reveals editorial headings word-by-word without layout shift and falls back
 * to immediate static rendering when prefers-reduced-motion is enabled.
 */
export function TextGenerateEffect({
  words = "",
  className,
  wordClassName,
  duration = 0.45,
  staggerDelay = 0.08,
  filter = true,
}) {
  const [scope, animate] = useAnimate();
  const prefersReducedMotion = useReducedMotion();
  const wordList = words.split(" ").filter(Boolean);

  useEffect(() => {
    if (prefersReducedMotion || !scope.current) return;

    animate(
      "span",
      {
        opacity: 1,
        filter: filter ? "blur(0px)" : "none",
      },
      {
        duration,
        delay: stagger(staggerDelay),
      }
    );
  }, [animate, duration, filter, prefersReducedMotion, scope, staggerDelay, words]);

  if (prefersReducedMotion) {
    return (
      <div className={cn("font-normal leading-snug tracking-tight text-foreground", className)}>
        {words}
      </div>
    );
  }

  return (
    <div
      ref={scope}
      className={cn("font-normal leading-snug tracking-tight text-foreground", className)}
    >
      {wordList.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          className={cn("inline-block mr-[0.26em] opacity-0", wordClassName)}
          style={{ filter: filter ? "blur(6px)" : "none" }}
        >
          {word}
        </motion.span>
      ))}
    </div>
  );
}

export default TextGenerateEffect;
