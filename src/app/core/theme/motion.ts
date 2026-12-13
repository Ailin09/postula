/**
 * OS-feel motion tokens (ms / dp). Keep interactions in the ~150–250ms band.
 * See store docs/motion-market-map.md — no View Transitions / WebGL / hover Bento.
 */
export const motion = {
  enterMs: 220,
  enterY: 12,
  enterScaleFrom: 0.98,
  staggerStepMs: 32,
  staggerMaxIndex: 5,
  pressInMs: 80,
  pressOutMs: 160,
  pressScaleButton: 0.96,
  pressScaleRow: 0.985,
  feedbackMs: 220,
  successPulseMs: 240,
} as const;

/** Short list stagger: index * step, capped. */
export function staggerDelay(index: number): number {
  return Math.min(Math.max(index, 0), motion.staggerMaxIndex) * motion.staggerStepMs;
}
