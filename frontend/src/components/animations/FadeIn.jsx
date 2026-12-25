import { motion } from "motion/react";
import { DURATION, EASE_EDITORIAL, VIEWPORT_ONCE } from "./motionPresets";

export function FadeIn({
  children,
  delay = 0,
  duration = DURATION.base,
  y = 0,
  scroll = false,
  className,
  ...props
}) {
  const initial = y ? { opacity: 0, y } : { opacity: 0 };
  const target = y ? { opacity: 1, y: 0 } : { opacity: 1 };
  const transition = { duration, delay, ease: EASE_EDITORIAL };

  if (scroll) {
    return (
      <motion.div
        initial={initial}
        whileInView={target}
        viewport={VIEWPORT_ONCE}
        transition={transition}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initial}
      animate={target}
      transition={transition}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export default FadeIn;
