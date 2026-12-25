import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { DURATION, EASE_EDITORIAL, VIEWPORT_ONCE } from "./motionPresets";

export function ImageReveal({
  src,
  alt = "",
  className,
  wrapperClassName,
  loading = "lazy",
  ...props
}) {
  return (
    <motion.div
      initial={{ opacity: 0, clipPath: "inset(0 0 6% 0)" }}
      whileInView={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: DURATION.slow, ease: EASE_EDITORIAL }}
      className={cn("overflow-hidden bg-surface-muted", wrapperClassName)}
    >
      <img
        src={src}
        alt={alt}
        loading={loading}
        className={cn("h-full w-full object-cover", className)}
        {...props}
      />
    </motion.div>
  );
}

export default ImageReveal;
