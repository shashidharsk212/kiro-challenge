# Implementation Plan: QR Code Generator

## Overview

A client-side QR code generator built as a single-page application using HTML, CSS, and vanilla JavaScript. The implementation follows a modular architecture with separate components for input validation, QR encoding (via the `qrcode-generator` CDN library), canvas-based image rendering, and a controller that orchestrates the flow. No build tooling is required.

## Tasks

- [x] 1. Set up project structure and HTML page
  - [x] 1.1 Create the directory structure and `index.html` with form inputs, QR display area, and download button
    - Create `qr-code-generator/` directory with `js/` subdirectory
    - Build the HTML page with: textarea for text/URL input, radio buttons for error correction level (L/M/Q/H with M selected by default), number input for module pixel size (default 10), Generate button, canvas/image display area, Download PNG button (hidden initially), error message container with `role="alert"`, and metadata display area
    - Include CDN script tag for `qrcode-generator` library with `onerror` handler
    - Include script tags for `js/validator.js`, `js/qr-encoder.js`, `js/renderer.js`, `js/app.js` in correct load order
    - Ensure all form controls have associated labels, fieldset/legend for radio group, and proper ARIA attributes
    - _Requirements: 3.1, 3.2, 3.5, 5.2, 7.1, 7.2, 7.4_

  - [x] 1.2 Create `styles.css` with responsive layout and accessible styling
    - Style the form layout, QR display area, download button, and error messages
    - Ensure WCAG AA color contrast for all text elements
    - Style error messages in red with appropriate visual hierarchy
    - Make layout responsive for various screen sizes
    - _Requirements: 7.1, 7.4_

- [x] 2. Implement input validation module
  - [x] 2.1 Implement `js/validator.js` with `validateInput`, `validateModuleSize`, and `validateErrorCorrectionLevel` functions
    - `validateInput(text)`: reject empty strings, whitespace-only strings, and inputs whose UTF-8 byte length exceeds 2953 bytes; accept valid non-empty strings with at least one non-whitespace character
    - `validateModuleSize(size)`: accept integers in [1, 100]; reject non-integers, non-numeric values, and out-of-range values
    - `validateErrorCorrectionLevel(level)`: accept L, M, Q, H (case-insensitive); reject all other values
    - Return `{ valid: boolean, error?: string, byteLength?: number }` from each function
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 3.1, 3.4, 5.1, 5.3, 5.4_

  - [x] 2.2 Write unit tests for `validateInput`
    - Test empty string → error
    - Test whitespace-only string → error
    - Test valid text → pass
    - Test 2954+ UTF-8 bytes → error
    - Test valid URL with http/https scheme → pass
    - Test string with exactly 2953 bytes → pass
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

  - [x] 2.3 Write unit tests for `validateModuleSize` and `validateErrorCorrectionLevel`
    - Test module size: 0 → error; 1 → pass; 50 → pass; 100 → pass; 101 → error; "abc" → error; 3.5 → error
    - Test EC level: "L"/"M"/"Q"/"H" → pass; "X" → error; "" → error; lowercase "l"/"m"/"q"/"h" → pass
    - _Requirements: 3.1, 3.4, 5.1, 5.3, 5.4_

  - [x] 2.4 Write property test for validation completeness
    - **Property 6: Validation Completeness**
    - For any randomly generated string, if it passes `validateInput` it must be non-empty and have at least one non-whitespace character and be ≤ 2953 UTF-8 bytes; if it fails, it must violate at least one of those constraints
    - **Validates: Requirements 1.1, 1.3, 1.4, 1.5**

- [x] 3. Implement QR encoding module
  - [x] 3.1 Implement `js/qr-encoder.js` with `encodeQR` and `detectEncodingMode` functions
    - `detectEncodingMode(text)`: return 'numeric' if input is all digits, 'alphanumeric' if input matches QR alphanumeric charset (0-9, A-Z, space, $, %, *, +, -, ., /, :), otherwise 'byte'
    - `encodeQR(text, errorCorrectionLevel)`: use the `qrcode-generator` library to create a QR code, automatically selecting the smallest version (1-40) that fits the input; return `{ modules: boolean[][], version, moduleCount, encodingMode }` or throw an error if capacity is exceeded
    - Map error correction levels to library type numbers (L=1, M=0, Q=3, H=2 per library convention)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 3.2 Write unit tests for `detectEncodingMode`
    - Test "12345" → numeric
    - Test "HELLO 123" → alphanumeric
    - Test "hello" → byte (lowercase not in QR alphanumeric set)
    - Test "http://example.com" → byte
    - Test "$%*+-./:" → alphanumeric
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x] 3.3 Write property test for mode selection determinism
    - **Property 3: Mode Selection Determinism**
    - For any randomly generated input string, `detectEncodingMode` always returns the same result for the same input, and it always selects the highest-priority mode whose character set contains all input characters
    - **Validates: Requirements 6.4**

  - [x] 3.4 Write property test for version minimality
    - **Property 4: Version Minimality**
    - For any valid input that produces a QR code at version V, encoding the same input with version V-1 capacity should exceed limits (confirming V is minimal)
    - **Validates: Requirements 2.2**

- [x] 4. Implement image rendering module
  - [x] 4.1 Implement `js/renderer.js` with `renderQRCode` and `calculateDimensions` functions
    - `calculateDimensions(moduleCount, moduleSize, quietZone)`: return `{ width: (moduleCount + 2 * quietZone) * moduleSize, height: (moduleCount + 2 * quietZone) * moduleSize }`
    - `renderQRCode(modules, moduleSize, quietZone)`: create an offscreen canvas with calculated dimensions, fill with white (#FFFFFF), draw black (#000000) squares for dark modules offset by quiet zone, export as PNG data URL and Blob; return `{ canvas, dataUrl, blob }`
    - Quiet zone fixed at 4 modules on all sides
    - Handle rendering errors by throwing with descriptive message
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1, 5.5_

  - [x] 4.2 Write unit tests for `calculateDimensions`
    - Test moduleCount=21, size=10, quiet=4 → 290×290
    - Test moduleCount=25, size=5, quiet=4 → 165×165
    - Test moduleCount=177, size=1, quiet=4 → 185×185
    - Test moduleCount=21, size=100, quiet=4 → 2900×2900
    - _Requirements: 4.1, 5.5_

  - [x] 4.3 Write property test for dimension invariant
    - **Property 2: Dimension Invariant**
    - For any valid moduleCount (21-177), moduleSize (1-100), and quietZone (4), the output dimensions always equal `(moduleCount + 2 * quietZone) * moduleSize`
    - **Validates: Requirements 4.1, 5.5**

  - [x] 4.4 Write property test for quiet zone guarantee
    - **Property 5: Quiet Zone Guarantee**
    - For any rendered QR code image, the outer 4-module border of pixels in each direction must all be white (#FFFFFF)
    - **Validates: Requirements 4.3**

- [x] 5. Checkpoint - Ensure all modules work independently
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement controller and wire components together
  - [x] 6.1 Implement `js/app.js` controller with `handleGenerate`, `handleDownload`, `showError`, and `displayQRCode` functions
    - `handleGenerate(event)`: prevent form default, extract input values, validate all inputs via validator functions, if invalid show error and return, encode via `encodeQR`, render via `renderQRCode`, display result and show download button, display metadata (version, encoding mode, dimensions)
    - `handleDownload()`: generate timestamp filename in format "qrcode-YYYYMMDD-HHmmss.png" (UTC), create download link with blob URL, trigger download
    - `showError(message)`: display error text in error container, clear QR display, hide download button
    - `displayQRCode(dataUrl)`: show image in display area at full resolution, clear any error messages, show download button
    - Add event listeners: form submit → handleGenerate, download button click → handleDownload, input changes → clear errors
    - Show selected error correction level to user within UI upon selection
    - _Requirements: 1.1, 2.4, 3.2, 3.5, 4.5, 5.2, 7.1, 7.2, 7.3, 7.4, 7.5_

  - [x] 6.2 Write integration tests for the full generation pipeline
    - Test: valid text input → QR code displayed and download button visible
    - Test: empty input → error shown, no QR displayed, download hidden
    - Test: invalid module size → error shown
    - Test: download button produces file with correct naming pattern "qrcode-YYYYMMDD-HHmmss.png"
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [x] 7. Add accessibility and error handling polish
  - [x] 7.1 Implement accessible error announcements and focus management
    - Ensure error container uses `role="alert"` and `aria-live="assertive"`
    - Move focus to error message when validation fails
    - Move focus to generated QR image after successful generation
    - Add `alt` text to QR code image describing its content (e.g., "QR code encoding: [truncated input]")
    - Ensure keyboard navigation works through all form controls and buttons
    - _Requirements: 7.1, 7.4_

  - [x] 7.2 Add CDN library load error handling
    - Implement `onerror` handler on the QR library script tag
    - Display user-friendly error message if library fails to load
    - Disable the Generate button if library is unavailable
    - _Requirements: 2.1_

- [x] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The `qrcode-generator` library is loaded from CDN — no npm install or build step required
- All JavaScript uses ES6+ features available in modern browsers

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1", "3.1", "4.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.4", "3.2", "3.3", "3.4", "4.2", "4.3", "4.4"] },
    { "id": 3, "tasks": ["6.1", "7.2"] },
    { "id": 4, "tasks": ["6.2", "7.1"] }
  ]
}
```
