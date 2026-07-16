/**
 * Unit tests for validateInput function.
 *
 * Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5
 */

import { describe, it, expect } from 'vitest';
const { validateInput } = require('../js/validator');

describe('validateInput', () => {
  // --- Requirement 1.3: Empty string → error ---
  describe('empty string', () => {
    it('rejects empty string with error', () => {
      const result = validateInput('');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error.toLowerCase()).toContain('empty');
    });
  });

  // --- Requirement 1.5: Whitespace-only string → error ---
  describe('whitespace-only string', () => {
    it('rejects spaces-only string', () => {
      const result = validateInput('   ');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('rejects tabs and newlines only', () => {
      const result = validateInput('\t\n\r ');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  // --- Requirement 1.1: Valid text → pass ---
  describe('valid text', () => {
    it('accepts valid non-empty text', () => {
      const result = validateInput('Hello World');
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
      expect(result.byteLength).toBeTypeOf('number');
    });

    it('accepts single character', () => {
      const result = validateInput('a');
      expect(result.valid).toBe(true);
      expect(result.byteLength).toBe(1);
    });
  });

  // --- Requirement 1.4: 2954+ UTF-8 bytes → error ---
  describe('input exceeding 2953 bytes', () => {
    it('rejects input with 2954 ASCII bytes', () => {
      const longString = 'a'.repeat(2954);
      const result = validateInput(longString);
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error.toLowerCase()).toMatch(/large|bytes/);
    });

    it('rejects multi-byte UTF-8 input exceeding 2953 bytes', () => {
      // Each emoji '😀' is 4 UTF-8 bytes. 739 emojis = 2956 bytes > 2953
      const emojiString = '😀'.repeat(739);
      const result = validateInput(emojiString);
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  // --- Requirement 1.2: Valid URL with http/https scheme → pass ---
  describe('valid URL', () => {
    it('accepts valid URL with http scheme', () => {
      const result = validateInput('http://example.com');
      expect(result.valid).toBe(true);
      expect(result.byteLength).toBeTypeOf('number');
    });

    it('accepts valid URL with https scheme', () => {
      const result = validateInput('https://www.example.com/path?query=1#fragment');
      expect(result.valid).toBe(true);
      expect(result.byteLength).toBeTypeOf('number');
    });
  });

  // --- Requirement 1.4 boundary: String with exactly 2953 bytes → pass ---
  describe('boundary at 2953 bytes', () => {
    it('accepts string with exactly 2953 bytes', () => {
      const boundaryString = 'a'.repeat(2953);
      const result = validateInput(boundaryString);
      expect(result.valid).toBe(true);
      expect(result.byteLength).toBe(2953);
    });
  });
});
