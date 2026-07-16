/**
 * Property-based test for Mode Selection Determinism
 * **Validates: Requirements 6.4**
 *
 * Property 3: Mode Selection Determinism
 * For any randomly generated input string, `detectEncodingMode` always returns
 * the same result for the same input, and it always selects the highest-priority
 * mode whose character set contains all input characters.
 *
 * Priority order: Numeric (highest) > Alphanumeric > Byte (lowest)
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { detectEncodingMode } from '../js/qr-encoder.js';

// Character sets for QR encoding modes
const NUMERIC_CHARS = '0123456789';
const ALPHANUMERIC_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

/**
 * Determines whether all characters in a string belong to the numeric set.
 */
function isNumeric(text) {
  return text.length > 0 && [...text].every(ch => NUMERIC_CHARS.includes(ch));
}

/**
 * Determines whether all characters in a string belong to the alphanumeric set.
 */
function isAlphanumeric(text) {
  return text.length > 0 && [...text].every(ch => ALPHANUMERIC_CHARS.includes(ch));
}

/**
 * Returns the expected mode based on priority: Numeric > Alphanumeric > Byte
 */
function expectedMode(text) {
  if (isNumeric(text)) return 'numeric';
  if (isAlphanumeric(text)) return 'alphanumeric';
  return 'byte';
}

describe('Property 3: Mode Selection Determinism', () => {
  it('detectEncodingMode is deterministic - same input always yields same result', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        (input) => {
          const result1 = detectEncodingMode(input);
          const result2 = detectEncodingMode(input);
          const result3 = detectEncodingMode(input);
          expect(result1).toBe(result2);
          expect(result2).toBe(result3);
        }
      ),
      { numRuns: 1000 }
    );
  });

  it('detectEncodingMode always selects the highest-priority mode for arbitrary strings', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        (input) => {
          const result = detectEncodingMode(input);
          const expected = expectedMode(input);
          expect(result).toBe(expected);
        }
      ),
      { numRuns: 1000 }
    );
  });

  it('numeric strings always select numeric mode (highest priority)', () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[0-9]{1,50}$/),
        (input) => {
          expect(detectEncodingMode(input)).toBe('numeric');
        }
      ),
      { numRuns: 500 }
    );
  });

  it('alphanumeric-only strings (with at least one non-digit) select alphanumeric mode', () => {
    const nonDigitAlphanumeric = ALPHANUMERIC_CHARS.split('').filter(ch => !NUMERIC_CHARS.includes(ch));
    fc.assert(
      fc.property(
        fc.tuple(
          fc.stringMatching(/^[0-9A-Z $%*+\-./:]{0,50}$/),
          fc.constantFrom(...nonDigitAlphanumeric)
        ),
        ([base, requiredNonDigit]) => {
          const input = base + requiredNonDigit;
          expect(detectEncodingMode(input)).toBe('alphanumeric');
        }
      ),
      { numRuns: 500 }
    );
  });

  it('strings with characters outside the alphanumeric set select byte mode', () => {
    // Generate strings containing at least one lowercase letter (not in alphanumeric set)
    fc.assert(
      fc.property(
        fc.tuple(
          fc.string({ minLength: 0, maxLength: 50 }),
          fc.stringMatching(/^[a-z]$/)
        ),
        ([base, nonAlphaChar]) => {
          const input = base + nonAlphaChar;
          expect(detectEncodingMode(input)).toBe('byte');
        }
      ),
      { numRuns: 500 }
    );
  });
});
