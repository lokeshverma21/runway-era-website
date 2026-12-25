import { motion } from "motion/react";
import {
  VIEWPORT_ONCE,
  staggerContainerVariants,
  staggerItemVariants,
} from "./motionPresets";

export function StaggerGroup({
  children,
  stagger = 0.06,
  delayChildren = 0,
  scroll = true,
  className,
  ...props
}) {
  const variants = staggerContainerVariants(stagger, delayChildren);

  if (scroll) {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="visible"
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className, ...props }) {
  return (
    <motion.div variants={staggerItemVariants} className={className} {...props}>
      {children}
    </motion.div>
  );
}

export default StaggerGroup;
