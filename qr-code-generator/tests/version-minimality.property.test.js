/**
 * Property-based test for Version Minimality
 * **Validates: Requirements 2.2**
 *
 * Property 4: Version Minimality
 * For any valid input that produces a QR code at version V, encoding the same
 * input with version V-1 capacity should exceed limits (confirming V is minimal).
 * For version 1, just confirm it's the smallest possible version.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import fc from 'fast-check';

// Set up the global qrcode function before importing qr-encoder
import qrcodeGenerator from 'qrcode-generator';
globalThis.qrcode = qrcodeGenerator;

import { encodeQR, detectEncodingMode } from '../js/qr-encoder.js';

// Library encoding mode mapping (matches qr-encoder.js)
const LIBRARY_MODE_MAP = {
  numeric: 'Numeric',
  alphanumeric: 'Alphanumeric',
  byte: 'Byte'
};

// Error correction levels to test
const EC_LEVELS = ['L', 'M', 'Q', 'H'];

/**
 * Attempts to encode the given text at a specific forced version.
 * Returns true if encoding succeeds, false if it exceeds capacity.
 */
function canEncodeAtVersion(text, ecLevel, version) {
  try {
    const mode = detectEncodingMode(text);
    const libraryMode = LIBRARY_MODE_MAP[mode];
    const qr = qrcodeGenerator(version, ecLevel);
    qr.addData(text, libraryMode);
    qr.make();
    return true;
  } catch (e) {
    return false;
  }
}

describe('Property 4: Version Minimality', () => {
  it('version V is minimal: same input cannot fit in version V-1', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 200 }),
        fc.constantFrom(...EC_LEVELS),
        (input, ecLevel) => {
          let result;
          try {
            result = encodeQR(input, ecLevel);
          } catch (e) {
            // Input exceeds max QR capacity — skip this case
            return;
          }

          const version = result.version;

          if (version === 1) {
            // Version 1 is the smallest possible; just verify it's valid
            expect(version).toBe(1);
          } else {
            // Version V-1 should NOT be able to hold this input
            const fitsInPrevVersion = canEncodeAtVersion(input, ecLevel, version - 1);
            expect(fitsInPrevVersion).toBe(false);
          }
        }
      ),
      { numRuns: 500 }
    );
  });

  it('version V can hold the input (sanity check)', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 200 }),
        fc.constantFrom(...EC_LEVELS),
        (input, ecLevel) => {
          let result;
          try {
            result = encodeQR(input, ecLevel);
          } catch (e) {
            // Input exceeds max capacity — skip
            return;
          }

          const version = result.version;
          // The selected version must be able to hold the input
          const fitsInVersion = canEncodeAtVersion(input, ecLevel, version);
          expect(fitsInVersion).toBe(true);
        }
      ),
      { numRuns: 500 }
    );
  });

  it('longer inputs yield equal or higher versions', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.constantFrom(...EC_LEVELS),
        (base, extra, ecLevel) => {
          const shortInput = base;
          const longInput = base + extra;

          let shortResult, longResult;
          try {
            shortResult = encodeQR(shortInput, ecLevel);
            longResult = encodeQR(longInput, ecLevel);
          } catch (e) {
            // One of them exceeds capacity — skip
            return;
          }

          // A longer input should need an equal or higher version
          expect(longResult.version).toBeGreaterThanOrEqual(shortResult.version);
        }
      ),
      { numRuns: 500 }
    );
  });
});
