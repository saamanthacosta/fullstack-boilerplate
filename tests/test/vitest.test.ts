import { describe, expect, it } from 'vitest';

describe('vitest type augmentation', () => {
  it('registers the axe matcher at runtime', () => {
    expect(typeof expect.extend).toBe('function');
    expect(expect).toHaveProperty('toHaveNoViolations');
  });
});
