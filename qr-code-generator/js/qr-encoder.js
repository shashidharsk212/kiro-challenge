/**
 * QR Encoder Module
 * Wraps the qrcode-generator library for QR code matrix generation.
 */

/**
 * Detects the optimal encoding mode for the given input.
 * Priority: Numeric > Alphanumeric > Byte
 * @param {string} text - Input text to analyze
 * @returns {'numeric' | 'alphanumeric' | 'byte'} - Selected encoding mode
 */
function detectEncodingMode(text) {
  if (/^\d+$/.test(text)) {
    return 'numeric';
  }

  if (/^[0-9A-Z $%*+\-./:]+$/.test(text)) {
    return 'alphanumeric';
  }

  return 'byte';
}

/**
 * Generates a QR code data matrix from validated input.
 * Uses the qrcode-generator library for ISO/IEC 18004 compliance.
 * @param {string} text - Validated input text
 * @param {string} errorCorrectionLevel - One of 'L', 'M', 'Q', 'H'
 * @returns {{ modules: boolean[][], version: number, moduleCount: number, encodingMode: string }}
 * @throws {Error} If input exceeds capacity at the given error correction level
 */
function encodeQR(text, errorCorrectionLevel) {
  var ecLevel = errorCorrectionLevel || 'M';

  // Map encoding mode strings to the library's mode parameter
  var encodingMode = detectEncodingMode(text);
  var libraryModeMap = {
    numeric: 'Numeric',
    alphanumeric: 'Alphanumeric',
    byte: 'Byte'
  };
  var libraryMode = libraryModeMap[encodingMode];

  // Use typeNumber 0 for auto version selection (smallest version that fits)
  var qr;
  try {
    qr = qrcode(0, ecLevel);
    qr.addData(text, libraryMode);
    qr.make();
  } catch (e) {
    throw new Error(
      'Input exceeds encoding capacity for error correction level ' + ecLevel
    );
  }

  var moduleCount = qr.getModuleCount();

  // Build the 2D boolean matrix
  var modules = [];
  for (var row = 0; row < moduleCount; row++) {
    var rowData = [];
    for (var col = 0; col < moduleCount; col++) {
      rowData.push(qr.isDark(row, col));
    }
    modules.push(rowData);
  }

  // Determine the version from module count: moduleCount = 4 * version + 17
  var version = (moduleCount - 17) / 4;

  return {
    modules: modules,
    version: version,
    moduleCount: moduleCount,
    encodingMode: encodingMode
  };
}

// Export for both browser (global) and Node.js (testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { encodeQR: encodeQR, detectEncodingMode: detectEncodingMode };
}
