/**
 * Unit tests for detectEncodingMode function
 * Validates: Requirements 6.1, 6.2, 6.3, 6.4
 */

import { describe, it, expect } from 'vitest';
import { detectEncodingMode } from '../js/qr-encoder.js';

describe('detectEncodingMode', () => {
  it('detects "12345" as numeric mode', () => {
    expect(detectEncodingMode('12345')).toBe('numeric');
  });

  it('detects "HELLO 123" as alphanumeric mode', () => {
    expect(detectEncodingMode('HELLO 123')).toBe('alphanumeric');
  });

  it('detects "hello" as byte mode (lowercase not in QR alphanumeric set)', () => {
    expect(detectEncodingMode('hello')).toBe('byte');
  });

  it('detects "http://example.com" as byte mode', () => {
    expect(detectEncodingMode('http://example.com')).toBe('byte');
  });

  it('detects "$%*+-./:" as alphanumeric mode', () => {
    expect(detectEncodingMode('$%*+-./:')).toBe('alphanumeric');
  });
});
