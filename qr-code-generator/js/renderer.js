/**
 * Image Renderer Module
 * Renders QR code data matrices to HTML5 Canvas and exports as PNG.
 */

/**
 * Calculates output image dimensions.
 * @param {number} moduleCount - QR matrix dimension (modules per side)
 * @param {number} moduleSize - Pixels per module
 * @param {number} quietZone - Quiet zone modules per side
 * @returns {{ width: number, height: number }}
 */
function calculateDimensions(moduleCount, moduleSize, quietZone) {
  var totalModules = moduleCount + 2 * quietZone;
  return {
    width: totalModules * moduleSize,
    height: totalModules * moduleSize
  };
}

/**
 * Renders a QR code data matrix to a canvas element and returns image data.
 * @param {boolean[][]} modules - 2D array of module states (true = dark)
 * @param {number} moduleSize - Pixels per module (default: 10)
 * @param {number} quietZone - Quiet zone in modules (fixed: 4)
 * @returns {{ canvas: HTMLCanvasElement, dataUrl: string, blob: Promise<Blob> }}
 */
function renderQRCode(modules, moduleSize, quietZone) {
  if (!modules || !Array.isArray(modules) || modules.length === 0) {
    throw new Error('Image rendering failed: invalid module data provided.');
  }

  if (typeof moduleSize !== 'number' || moduleSize < 1) {
    throw new Error('Image rendering failed: moduleSize must be a positive number.');
  }

  if (typeof quietZone !== 'number' || quietZone < 0) {
    throw new Error('Image rendering failed: quietZone must be a non-negative number.');
  }

  var moduleCount = modules.length;
  var dimensions = calculateDimensions(moduleCount, moduleSize, quietZone);

  // Create offscreen canvas
  var canvas;
  try {
    canvas = document.createElement('canvas');
  } catch (e) {
    throw new Error('Image rendering failed: unable to create canvas element.');
  }

  canvas.width = dimensions.width;
  canvas.height = dimensions.height;

  var ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image rendering failed: unable to get canvas 2D context.');
  }

  // Fill entire canvas with white (background + quiet zone)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, dimensions.width, dimensions.height);

  // Draw dark modules as black squares offset by quiet zone
  ctx.fillStyle = '#000000';
  var offset = quietZone * moduleSize;

  for (var row = 0; row < moduleCount; row++) {
    if (!Array.isArray(modules[row])) {
      throw new Error('Image rendering failed: invalid module row at index ' + row + '.');
    }
    for (var col = 0; col < modules[row].length; col++) {
      if (modules[row][col]) {
        ctx.fillRect(
          offset + col * moduleSize,
          offset + row * moduleSize,
          moduleSize,
          moduleSize
        );
      }
    }
  }

  // Export as PNG data URL
  var dataUrl;
  try {
    dataUrl = canvas.toDataURL('image/png');
  } catch (e) {
    throw new Error('Image rendering failed: unable to export canvas as PNG data URL.');
  }

  // Export as Blob (returns a Promise)
  var blob = new Promise(function (resolve, reject) {
    try {
      canvas.toBlob(function (b) {
        if (b) {
          resolve(b);
        } else {
          reject(new Error('Image rendering failed: unable to create PNG blob.'));
        }
      }, 'image/png');
    } catch (e) {
      reject(new Error('Image rendering failed: toBlob is not supported.'));
    }
  });

  return {
    canvas: canvas,
    dataUrl: dataUrl,
    blob: blob
  };
}

// Export for both browser (global scope) and Node.js testing (module.exports)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { renderQRCode: renderQRCode, calculateDimensions: calculateDimensions };
}
