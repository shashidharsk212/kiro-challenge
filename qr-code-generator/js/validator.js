/**
 * Input validation module for QR Code Generator.
 * Validates user input text, module size, and error correction level.
 */

/**
 * Validates user input for QR code generation.
 * Rejects empty strings, whitespace-only strings, and inputs whose
 * UTF-8 byte length exceeds 2953 bytes.
 * @param {string} text - The user-provided input text or URL
 * @returns {{ valid: boolean, error?: string, byteLength?: number }}
 */
function validateInput(text) {
  if (typeof text !== 'string' || text.length === 0) {
    return { valid: false, error: 'Input must not be empty' };
  }

  if (text.trim().length === 0) {
    return { valid: false, error: 'Input must contain at least one non-whitespace character' };
  }

  var encoder = typeof TextEncoder !== 'undefined'
    ? new TextEncoder()
    : null;

  var byteLength;
  if (encoder) {
    byteLength = encoder.encode(text).length;
  } else {
    // Node.js fallback
    byteLength = Buffer.byteLength(text, 'utf8');
  }

  if (byteLength > 2953) {
    return { valid: false, error: 'Input is too large (max 2953 bytes)', byteLength: byteLength };
  }

  return { valid: true, byteLength: byteLength };
}

/**
 * Validates module pixel size parameter.
 * Accepts integers in [1, 100]; rejects non-integers, non-numeric values,
 * and out-of-range values.
 * @param {*} size - The user-provided module size value
 * @returns {{ valid: boolean, error?: string }}
 */
function validateModuleSize(size) {
  if (typeof size !== 'number' || !Number.isFinite(size)) {
    return { valid: false, error: 'Module size must be an integer between 1 and 100' };
  }

  if (!Number.isInteger(size)) {
    return { valid: false, error: 'Module size must be an integer between 1 and 100' };
  }

  if (size < 1 || size > 100) {
    return { valid: false, error: 'Module size must be an integer between 1 and 100' };
  }

  return { valid: true };
}

/**
 * Validates error correction level parameter.
 * Accepts L, M, Q, H (case-insensitive); rejects all other values.
 * @param {string} level - The user-provided error correction level
 * @returns {{ valid: boolean, error?: string }}
 */
function validateErrorCorrectionLevel(level) {
  if (typeof level !== 'string') {
    return { valid: false, error: 'Error correction level must be L, M, Q, or H' };
  }

  var normalized = level.toUpperCase();
  if (normalized !== 'L' && normalized !== 'M' && normalized !== 'Q' && normalized !== 'H') {
    return { valid: false, error: 'Error correction level must be L, M, Q, or H' };
  }

  return { valid: true };
}

// Export for both browser (global scope) and Node.js (module.exports)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { validateInput, validateModuleSize, validateErrorCorrectionLevel };
}
