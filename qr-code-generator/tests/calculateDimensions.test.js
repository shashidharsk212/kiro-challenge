/**
 * Unit tests for calculateDimensions function.
 *
 * Validates: Requirements 4.1, 5.5
 */

import { describe, it, expect } from 'vitest';
const { calculateDimensions } = require('../js/renderer');

describe('calculateDimensions', () => {
  // Formula: width = height = (moduleCount + 2 * quietZone) * moduleSize

  it('moduleCount=21, size=10, quiet=4 → 290×290', () => {
    const result = calculateDimensions(21, 10, 4);
    expect(result.width).toBe(290);
    expect(result.height).toBe(290);
  });

  it('moduleCount=25, size=5, quiet=4 → 165×165', () => {
    const result = calculateDimensions(25, 5, 4);
    expect(result.width).toBe(165);
    expect(result.height).toBe(165);
  });

  it('moduleCount=177, size=1, quiet=4 → 185×185', () => {
    const result = calculateDimensions(177, 1, 4);
    expect(result.width).toBe(185);
    expect(result.height).toBe(185);
  });

  it('moduleCount=21, size=100, quiet=4 → 2900×2900', () => {
    const result = calculateDimensions(21, 100, 4);
    expect(result.width).toBe(2900);
    expect(result.height).toBe(2900);
  });
});
