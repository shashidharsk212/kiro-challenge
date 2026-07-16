/**
 * Integration tests for the full QR code generation pipeline.
 *
 * Validates: Requirements 7.1, 7.2, 7.3, 7.4
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { createCanvas } from 'canvas';
import fs from 'fs';
import path from 'path';

// Read source files
const validatorSrc = fs.readFileSync(path.resolve(__dirname, '../js/validator.js'), 'utf-8');
const encoderSrc = fs.readFileSync(path.resolve(__dirname, '../js/qr-encoder.js'), 'utf-8');
const rendererSrc = fs.readFileSync(path.resolve(__dirname, '../js/renderer.js'), 'utf-8');
const appSrc = fs.readFileSync(path.resolve(__dirname, '../js/app.js'), 'utf-8');

const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>QR Code Generator</title></head>
<body>
  <form id="qr-form" novalidate>
    <textarea id="qr-input" name="text"></textarea>
    <fieldset>
      <legend>Error Correction Level</legend>
      <input type="radio" name="ec-level" value="L">
      <input type="radio" name="ec-level" value="M" checked>
      <input type="radio" name="ec-level" value="Q">
      <input type="radio" name="ec-level" value="H">
    </fieldset>
    <input type="number" id="module-size" value="10">
    <button type="submit" id="generate-btn">Generate QR Code</button>
  </form>
  <div id="error-container" role="alert"></div>
  <div id="qr-display"></div>
  <button type="button" id="download-btn" hidden>Download PNG</button>
  <div id="qr-metadata"></div>
</body>
</html>`;

/**
 * Sets up a fresh jsdom environment with all modules loaded.
 * Returns the window object for assertions.
 */
function setupEnvironment() {
  const dom = new JSDOM(htmlTemplate, {
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    url: 'http://localhost',
  });

  const { window } = dom;

  // Polyfill canvas creation via the `canvas` npm package
  const originalCreateElement = window.document.createElement.bind(window.document);
  window.document.createElement = function (tagName, options) {
    if (tagName.toLowerCase() === 'canvas') {
      const canvas = createCanvas(1, 1);
      // Make it behave like a DOM canvas element
      canvas.toBlob = function (callback, type) {
        const dataUrl = canvas.toDataURL(type || 'image/png');
        const binary = Buffer.from(dataUrl.split(',')[1], 'base64');
        const blob = new window.Blob([binary], { type: type || 'image/png' });
        callback(blob);
      };
      // Allow width/height to be set (node-canvas supports this)
      return canvas;
    }
    return originalCreateElement(tagName, options);
  };

  // Polyfill URL.createObjectURL and revokeObjectURL
  window.URL.createObjectURL = vi.fn(() => 'blob:http://localhost/fake-blob-url');
  window.URL.revokeObjectURL = vi.fn();

  // Load qrcode-generator as the global `qrcode` function
  const qrcodeGenerator = require('qrcode-generator');
  window.qrcode = qrcodeGenerator;

  // Load validator into global scope
  window.eval(validatorSrc);

  // Load encoder into global scope
  window.eval(encoderSrc);

  // Load renderer into global scope
  window.eval(rendererSrc);

  // Load app.js (attaches event listeners)
  window.eval(appSrc);

  return { dom, window };
}

describe('Integration: Full Generation Pipeline', () => {
  let window;
  let dom;

  beforeEach(() => {
    const env = setupEnvironment();
    dom = env.dom;
    window = env.window;
  });

  describe('Valid text input → QR code displayed and download button visible', () => {
    it('generates and displays a QR code for valid text input', async () => {
      const { document } = window;

      // Set valid input
      document.getElementById('qr-input').value = 'Hello World';
      document.getElementById('module-size').value = '10';

      // Submit the form
      const form = document.getElementById('qr-form');
      const submitEvent = new window.Event('submit', { bubbles: true, cancelable: true });
      form.dispatchEvent(submitEvent);

      // Wait for blob promise to resolve
      await new Promise((resolve) => setTimeout(resolve, 50));

      // QR code should be displayed (img element inside qr-display)
      const qrDisplay = document.getElementById('qr-display');
      const img = qrDisplay.querySelector('img');
      expect(img).not.toBeNull();
      expect(img.src).toMatch(/^data:image\/png/);
      expect(img.alt).toMatch(/QR code/i);

      // Download button should be visible
      const downloadBtn = document.getElementById('download-btn');
      expect(downloadBtn.hidden).toBe(false);

      // Error container should be empty
      const errorContainer = document.getElementById('error-container');
      expect(errorContainer.textContent).toBe('');

      // Metadata should be displayed
      const metadata = document.getElementById('qr-metadata');
      expect(metadata.textContent).toContain('Version');
      expect(metadata.textContent).toContain('Mode');
    });
  });

  describe('Empty input → error shown, no QR displayed, download hidden', () => {
    it('shows error and hides QR/download for empty input', () => {
      const { document } = window;

      // Set empty input
      document.getElementById('qr-input').value = '';
      document.getElementById('module-size').value = '10';

      // Submit the form
      const form = document.getElementById('qr-form');
      const submitEvent = new window.Event('submit', { bubbles: true, cancelable: true });
      form.dispatchEvent(submitEvent);

      // Error should be shown
      const errorContainer = document.getElementById('error-container');
      expect(errorContainer.textContent).not.toBe('');
      expect(errorContainer.textContent.toLowerCase()).toContain('empty');

      // QR display should be empty
      const qrDisplay = document.getElementById('qr-display');
      expect(qrDisplay.innerHTML).toBe('');

      // Download button should be hidden
      const downloadBtn = document.getElementById('download-btn');
      expect(downloadBtn.hidden).toBe(true);
    });
  });

  describe('Invalid module size → error shown', () => {
    it('shows error for module size of 0', () => {
      const { document } = window;

      // Set valid text but invalid module size
      document.getElementById('qr-input').value = 'Test';
      document.getElementById('module-size').value = '0';

      // Submit the form
      const form = document.getElementById('qr-form');
      const submitEvent = new window.Event('submit', { bubbles: true, cancelable: true });
      form.dispatchEvent(submitEvent);

      // Error should be shown
      const errorContainer = document.getElementById('error-container');
      expect(errorContainer.textContent).not.toBe('');
      expect(errorContainer.textContent.toLowerCase()).toContain('module size');

      // QR display should be empty
      const qrDisplay = document.getElementById('qr-display');
      expect(qrDisplay.innerHTML).toBe('');

      // Download button should be hidden
      const downloadBtn = document.getElementById('download-btn');
      expect(downloadBtn.hidden).toBe(true);
    });

    it('shows error for module size of 101', () => {
      const { document } = window;

      document.getElementById('qr-input').value = 'Test';
      document.getElementById('module-size').value = '101';

      const form = document.getElementById('qr-form');
      const submitEvent = new window.Event('submit', { bubbles: true, cancelable: true });
      form.dispatchEvent(submitEvent);

      const errorContainer = document.getElementById('error-container');
      expect(errorContainer.textContent).not.toBe('');
      expect(errorContainer.textContent.toLowerCase()).toContain('module size');
    });
  });

  describe('Download button produces file with correct naming pattern', () => {
    it('generates filename matching "qrcode-YYYYMMDD-HHmmss.png" pattern', async () => {
      const { document } = window;

      // Generate a QR code first
      document.getElementById('qr-input').value = 'Download Test';
      document.getElementById('module-size').value = '10';

      const form = document.getElementById('qr-form');
      const submitEvent = new window.Event('submit', { bubbles: true, cancelable: true });
      form.dispatchEvent(submitEvent);

      // Wait for blob to resolve
      await new Promise((resolve) => setTimeout(resolve, 50));

      // Track the download link created
      let downloadFilename = null;
      const originalCreateElement = document.createElement.bind(document);
      document.createElement = function (tagName) {
        const el = originalCreateElement(tagName);
        if (tagName.toLowerCase() === 'a') {
          const originalClick = el.click;
          Object.defineProperty(el, 'click', {
            value: function () {
              downloadFilename = el.download;
            },
          });
        }
        return el;
      };

      // Click download button
      const downloadBtn = document.getElementById('download-btn');
      downloadBtn.click();

      // Verify filename matches the expected pattern
      expect(downloadFilename).not.toBeNull();
      expect(downloadFilename).toMatch(/^qrcode-\d{8}-\d{6}\.png$/);

      // Verify the timestamp components are valid
      const match = downloadFilename.match(/^qrcode-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})\.png$/);
      expect(match).not.toBeNull();

      const [, year, month, day, hours, minutes, seconds] = match;
      expect(parseInt(year)).toBeGreaterThanOrEqual(2024);
      expect(parseInt(month)).toBeGreaterThanOrEqual(1);
      expect(parseInt(month)).toBeLessThanOrEqual(12);
      expect(parseInt(day)).toBeGreaterThanOrEqual(1);
      expect(parseInt(day)).toBeLessThanOrEqual(31);
      expect(parseInt(hours)).toBeLessThanOrEqual(23);
      expect(parseInt(minutes)).toBeLessThanOrEqual(59);
      expect(parseInt(seconds)).toBeLessThanOrEqual(59);
    });
  });
});
