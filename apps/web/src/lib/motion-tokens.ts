export const motionTokens = {
  duration: {
    instant: 0.08,
    fast: 0.18,
    normal: 0.32,
    slow: 0.52,
  },
  easing: {
    smooth: [0.22, 1, 0.36, 1] as const,
    sharp: [0.4, 0, 0.2, 1] as const,
  },
  distance: {
    xs: 4,
    sm: 8,
    md: 14,
    lg: 22,
  },
  scale: {
    subtle: 0.99,
    press: 0.97,
    lift: 1.015,
  },
} as const;

export const springs = {
  snappy: { type: "spring" as const, stiffness: 360, damping: 32 },
  gentle: { type: "spring" as const, stiffness: 180, damping: 24 },
  scrollRail: { stiffness: 220, damping: 32, restDelta: 0.001 },
} as const;
