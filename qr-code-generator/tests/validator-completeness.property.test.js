/**
 * Property-based test for validation completeness.
 *
 * **Validates: Requirements 1.1, 1.3, 1.4, 1.5**
 *
 * Property 6: Validation Completeness
 * For any randomly generated string, if it passes `validateInput` it must be
 * non-empty, have at least one non-whitespace character, and be ≤ 2953 UTF-8
 * bytes. If it fails, it must violate at least one of those constraints.
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
const { validateInput } = require('../js/validator');

/**
 * Helper: compute UTF-8 byte length of a string
 */
function utf8ByteLength(str) {
  return Buffer.byteLength(str, 'utf8');
}

/**
 * Helper: check if a string has at least one non-whitespace character
 */
function hasNonWhitespace(str) {
  return str.trim().length > 0;
}

describe('Property 6: Validation Completeness', () => {
  it('valid results imply non-empty, has non-whitespace, and ≤ 2953 UTF-8 bytes', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 0, maxLength: 4000 }), (input) => {
        const result = validateInput(input);

        if (result.valid) {
          // If validation passes, ALL constraints must hold
          expect(input.length).toBeGreaterThan(0);
          expect(hasNonWhitespace(input)).toBe(true);
          expect(utf8ByteLength(input)).toBeLessThanOrEqual(2953);
        }
      }),
      { numRuns: 1000 }
    );
  });

  it('invalid results imply at least one constraint is violated', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 0, maxLength: 4000 }), (input) => {
        const result = validateInput(input);

        if (!result.valid) {
          // If validation fails, at least one constraint must be violated
          const isEmpty = input.length === 0;
          const isWhitespaceOnly = !hasNonWhitespace(input);
          const exceedsByteLimit = utf8ByteLength(input) > 2953;

          expect(isEmpty || isWhitespaceOnly || exceedsByteLimit).toBe(true);
        }
      }),
      { numRuns: 1000 }
    );
  });

  it('strings exceeding 2953 UTF-8 bytes always fail validation', () => {
    // Generate strings that are guaranteed to exceed the byte limit
    fc.assert(
      fc.property(
        fc.string({ minLength: 2954, maxLength: 4000 }),
        (input) => {
          // Only test inputs that actually exceed 2953 bytes
          // (single-byte chars at minLength 2954 guarantees this for ASCII,
          //  but fc.string may produce multi-byte chars making it even larger)
          if (utf8ByteLength(input) > 2953) {
            const result = validateInput(input);
            expect(result.valid).toBe(false);
          }
        }
      ),
      { numRuns: 500 }
    );
  });

  it('whitespace-only strings always fail validation', () => {
    // Generate strings composed only of whitespace characters
    const whitespaceChars = [' ', '\t', '\n', '\r', '\f', '\v'];
    const whitespaceArb = fc
      .array(fc.constantFrom(...whitespaceChars), { minLength: 1, maxLength: 100 })
      .map((chars) => chars.join(''));

    fc.assert(
      fc.property(whitespaceArb, (input) => {
        const result = validateInput(input);
        expect(result.valid).toBe(false);
      }),
      { numRuns: 500 }
    );
  });

  it('non-empty strings with non-whitespace and ≤ 2953 bytes always pass validation', () => {
    // Generate strings that satisfy all constraints
    const validStringArb = fc
      .string({ minLength: 1, maxLength: 2953 })
      .filter((s) => s.trim().length > 0 && utf8ByteLength(s) <= 2953);

    fc.assert(
      fc.property(validStringArb, (input) => {
        const result = validateInput(input);
        expect(result.valid).toBe(true);
      }),
      { numRuns: 1000 }
    );
  });
});
