/**
 * Property-based test for quiet zone guarantee.
 *
 * **Validates: Requirements 4.3**
 *
 * Property 5: Quiet Zone Guarantee
 * For any rendered QR code image, the outer 4-module border of pixels in each
 * direction must all be white (#FFFFFF).
 */

import { describe, it, expect, beforeAll } from 'vitest';
import fc from 'fast-check';
import { JSDOM } from 'jsdom';

// Set up DOM environment for canvas rendering
beforeAll(() => {
  const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
    pretendToBeVisual: true,
  });
  global.document = dom.window.document;
});

const { renderQRCode } = require('../js/renderer');

/**
 * Arbitrary: generates a random square boolean matrix (simulating QR modules).
 * Size range: 5x5 to 21x21 for performance.
 */
const moduleMatrixArb = fc
  .integer({ min: 5, max: 21 })
  .chain((size) =>
    fc
      .array(fc.array(fc.boolean(), { minLength: size, maxLength: size }), {
        minLength: size,
        maxLength: size,
      })
      .map((rows) => ({ modules: rows, size }))
  );

/**
 * Arbitrary: random module pixel size between 1 and 10 (kept small for performance).
 */
const moduleSizeArb = fc.integer({ min: 1, max: 10 });

describe('Property 5: Quiet Zone Guarantee', () => {
  it('outer 4-module border pixels are all white for any rendered QR code', () => {
    const QUIET_ZONE = 4;

    fc.assert(
      fc.property(moduleMatrixArb, moduleSizeArb, ({ modules, size }, moduleSize) => {
        const result = renderQRCode(modules, moduleSize, QUIET_ZONE);
        const canvas = result.canvas;
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const width = canvas.width;
        const height = canvas.height;

        const quietPixels = QUIET_ZONE * moduleSize;

        // Helper: check a single pixel is white (RGBA: 255, 255, 255, 255)
        function isWhite(x, y) {
          const idx = (y * width + x) * 4;
          return (
            data[idx] === 255 &&
            data[idx + 1] === 255 &&
            data[idx + 2] === 255 &&
            data[idx + 3] === 255
          );
        }

        // Check top quiet zone (rows 0 to quietPixels-1, all columns)
        for (let y = 0; y < quietPixels; y++) {
          for (let x = 0; x < width; x++) {
            if (!isWhite(x, y)) {
              expect.fail(
                `Non-white pixel at (${x}, ${y}) in top quiet zone. ` +
                `Matrix size: ${size}, moduleSize: ${moduleSize}`
              );
            }
          }
        }

        // Check bottom quiet zone (rows height-quietPixels to height-1, all columns)
        for (let y = height - quietPixels; y < height; y++) {
          for (let x = 0; x < width; x++) {
            if (!isWhite(x, y)) {
              expect.fail(
                `Non-white pixel at (${x}, ${y}) in bottom quiet zone. ` +
                `Matrix size: ${size}, moduleSize: ${moduleSize}`
              );
            }
          }
        }

        // Check left quiet zone (all rows, columns 0 to quietPixels-1)
        for (let y = quietPixels; y < height - quietPixels; y++) {
          for (let x = 0; x < quietPixels; x++) {
            if (!isWhite(x, y)) {
              expect.fail(
                `Non-white pixel at (${x}, ${y}) in left quiet zone. ` +
                `Matrix size: ${size}, moduleSize: ${moduleSize}`
              );
            }
          }
        }

        // Check right quiet zone (all rows, columns width-quietPixels to width-1)
        for (let y = quietPixels; y < height - quietPixels; y++) {
          for (let x = width - quietPixels; x < width; x++) {
            if (!isWhite(x, y)) {
              expect.fail(
                `Non-white pixel at (${x}, ${y}) in right quiet zone. ` +
                `Matrix size: ${size}, moduleSize: ${moduleSize}`
              );
            }
          }
        }
      }),
      { numRuns: 100 }
    );
  });
});
