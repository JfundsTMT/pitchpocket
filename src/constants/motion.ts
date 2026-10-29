// Apple's fluid-interface defaults (WWDC 2018, "Designing Fluid Interfaces"),
// translated to reanimated's { dampingRatio, duration } spring config, which
// maps directly to Apple's own damping/response pair. Critically damped
// (ratio 1) settles with no bounce — the default for anything the user
// didn't just throw. Reserve PressBounce for gesture-driven momentum only.
export const Motion = {
  press: { dampingRatio: 1, duration: 300 },
  pressScale: 0.96,
} as const;
