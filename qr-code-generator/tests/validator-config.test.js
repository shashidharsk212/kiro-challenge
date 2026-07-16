/**
 * Unit tests for validateModuleSize and validateErrorCorrectionLevel
 * Validates: Requirements 3.1, 3.4, 5.1, 5.3, 5.4
 */

import { describe, it, expect } from 'vitest';
const { validateModuleSize, validateErrorCorrectionLevel } = require('../js/validator');

// --- validateModuleSize tests ---
describe('validateModuleSize', () => {
  it('rejects 0 (below minimum)', () => {
    const result = validateModuleSize(0);
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('accepts 1 (minimum valid)', () => {
    const result = validateModuleSize(1);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts 50 (mid-range)', () => {
    const result = validateModuleSize(50);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts 100 (maximum valid)', () => {
    const result = validateModuleSize(100);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('rejects 101 (above maximum)', () => {
    const result = validateModuleSize(101);
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('rejects "abc" (non-numeric string)', () => {
    const result = validateModuleSize("abc");
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('rejects 3.5 (non-integer)', () => {
    const result = validateModuleSize(3.5);
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });
});

// --- validateErrorCorrectionLevel tests ---
describe('validateErrorCorrectionLevel', () => {
  it('accepts "L"', () => {
    const result = validateErrorCorrectionLevel("L");
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts "M"', () => {
    const result = validateErrorCorrectionLevel("M");
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts "Q"', () => {
    const result = validateErrorCorrectionLevel("Q");
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts "H"', () => {
    const result = validateErrorCorrectionLevel("H");
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('rejects "X" (invalid level)', () => {
    const result = validateErrorCorrectionLevel("X");
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('rejects "" (empty string)', () => {
    const result = validateErrorCorrectionLevel("");
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('accepts lowercase "l"', () => {
    const result = validateErrorCorrectionLevel("l");
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts lowercase "m"', () => {
    const result = validateErrorCorrectionLevel("m");
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts lowercase "q"', () => {
    const result = validateErrorCorrectionLevel("q");
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts lowercase "h"', () => {
    const result = validateErrorCorrectionLevel("h");
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
