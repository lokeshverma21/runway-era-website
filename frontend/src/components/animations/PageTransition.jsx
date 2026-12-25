import { motion } from "motion/react";
import { DURATION, EASE_EDITORIAL } from "./motionPresets";

export function PageTransition({ children, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.base, ease: EASE_EDITORIAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default PageTransition;
