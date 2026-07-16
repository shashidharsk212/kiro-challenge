/**
 * Property-based test for dimension invariant.
 *
 * **Validates: Requirements 4.1, 5.5**
 *
 * Property 2: Dimension Invariant
 * For any valid moduleCount (21-177), moduleSize (1-100), and quietZone (4),
 * the output dimensions always equal `(moduleCount + 2 * quietZone) * moduleSize`.
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
const { calculateDimensions } = require('../js/renderer');

describe('Property 2: Dimension Invariant', () => {
  it('output dimensions always equal (moduleCount + 2 * quietZone) * moduleSize', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 21, max: 177 }),  // moduleCount: valid QR versions (21 to 177)
        fc.integer({ min: 1, max: 100 }),   // moduleSize: pixels per module
        (moduleCount, moduleSize) => {
          const quietZone = 4;
          const result = calculateDimensions(moduleCount, moduleSize, quietZone);
          const expected = (moduleCount + 2 * quietZone) * moduleSize;

          expect(result.width).toBe(expected);
          expect(result.height).toBe(expected);
        }
      ),
      { numRuns: 1000 }
    );
  });

  it('width always equals height (square image)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 21, max: 177 }),  // moduleCount
        fc.integer({ min: 1, max: 100 }),   // moduleSize
        (moduleCount, moduleSize) => {
          const quietZone = 4;
          const result = calculateDimensions(moduleCount, moduleSize, quietZone);

          expect(result.width).toBe(result.height);
        }
      ),
      { numRuns: 1000 }
    );
  });
});
