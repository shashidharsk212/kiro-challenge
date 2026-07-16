/**
 * Unit tests for detectEncodingMode function
 * Validates: Requirements 6.1, 6.2, 6.3, 6.4
 *
 * Run with: node tests/test-detect-encoding-mode.js
 */

const assert = require('assert');
const { detectEncodingMode } = require('../js/qr-encoder.js');

// Test: digits-only input returns 'numeric'
assert.strictEqual(
  detectEncodingMode('12345'),
  'numeric',
  '"12345" should be detected as numeric mode'
);

// Test: uppercase letters, digits, and space returns 'alphanumeric'
assert.strictEqual(
  detectEncodingMode('HELLO 123'),
  'alphanumeric',
  '"HELLO 123" should be detected as alphanumeric mode'
);

// Test: lowercase letters are not in QR alphanumeric set, returns 'byte'
assert.strictEqual(
  detectEncodingMode('hello'),
  'byte',
  '"hello" should be detected as byte mode (lowercase not in QR alphanumeric set)'
);

// Test: URL with lowercase and special chars returns 'byte'
assert.strictEqual(
  detectEncodingMode('http://example.com'),
  'byte',
  '"http://example.com" should be detected as byte mode'
);

// Test: QR alphanumeric special characters returns 'alphanumeric'
assert.strictEqual(
  detectEncodingMode('$%*+-./:'),
  'alphanumeric',
  '"$%*+-./:" should be detected as alphanumeric mode'
);

console.log('All detectEncodingMode tests passed! (5/5)');
