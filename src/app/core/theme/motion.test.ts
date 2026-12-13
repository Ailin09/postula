import { describe, expect, test } from 'vitest';
import { motion, staggerDelay } from './motion.ts';

describe('motion tokens', () => {
  test('enter stays in the purposeful 150–250ms band', () => {
    expect(motion.enterMs).toBeGreaterThanOrEqual(150);
    expect(motion.enterMs).toBeLessThanOrEqual(250);
  });

  test('stagger is short and capped', () => {
    expect(staggerDelay(0)).toBe(0);
    expect(staggerDelay(2)).toBe(motion.staggerStepMs * 2);
    expect(staggerDelay(99)).toBe(
      motion.staggerMaxIndex * motion.staggerStepMs,
    );
    expect(staggerDelay(99)).toBeLessThan(200);
  });
});
