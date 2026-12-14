export const MOTION_TIMING = {
  fast: 0.15,
  normal: 0.22,
  medium: 0.35,
  slow: 0.5,
  entrance: 0.65,
  easeOut: [0.22, 1, 0.36, 1],
};

export const viewportOnce = {
  once: true,
  amount: 0.18,
};

export const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_TIMING.slow,
      delay,
      ease: MOTION_TIMING.easeOut,
    },
  }),
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: (delay = 0) => ({
    opacity: 1,
    transition: {
      duration: MOTION_TIMING.medium,
      delay,
      ease: MOTION_TIMING.easeOut,
    },
  }),
};

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};
