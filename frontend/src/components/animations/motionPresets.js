export const EASE_EDITORIAL = [0.22, 1, 0.36, 1];

export const DURATION = {
  fast: 0.18,
  base: 0.35,
  slow: 0.55,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.2,
};

export const fadeInVariants = {
  hidden: { opacity: 0 },
  visible: (delay = 0) => ({
    opacity: 1,
    transition: { duration: DURATION.base, delay, ease: EASE_EDITORIAL },
  }),
};

export const fadeUpVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, delay, ease: EASE_EDITORIAL },
  }),
};

export const staggerContainerVariants = (stagger = 0.06, delayChildren = 0) => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren: stagger,
      delayChildren,
    },
  },
});

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE_EDITORIAL },
  },
};
