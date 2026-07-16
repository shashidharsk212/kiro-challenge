# Technical Design Document

## Overview

A web-based QR Code generator implemented as a single-page application using HTML, CSS, and JavaScript. The application uses the `qrcode` npm library (or CDN-loaded equivalent) for ISO/IEC 18004 compliant QR code generation, and the HTML5 Canvas API for image rendering. The UI provides a form for input and configuration, displays the generated QR code, and offers a download button.

## Architecture

### System Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (Client)                       │
│                                                          │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐ │
│  │   UI Layer   │───▶│  Controller  │───▶│  QR Core  │ │
│  │  (HTML/CSS)  │◀───│  (app.js)    │◀───│(qrcode.js)│ │
│  └──────────────┘    └──────────────┘    └───────────┘ │
│         │                    │                    │      │
│         ▼                    ▼                    ▼      │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐ │
│  │    Canvas    │    │   Input      │    │  Image    │  │
│  │   Display    │    │  Validator   │    │ Renderer  │  │
│  └──────────────┘    └──────────────┘    └───────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Component Breakdown

| Component | Responsibility | File |
|-----------|---------------|------|
| UI Layer | Form inputs, buttons, QR display area, error messages | `index.html`, `styles.css` |
| Controller | Orchestrates validation → encoding → rendering flow | `js/app.js` |
| Input Validator | Validates text/URL input, enforces size limits | `js/validator.js` |
| QR Core | QR code encoding (delegates to qrcode library) | `js/qr-encoder.js` |
| Image Renderer | Canvas-based PNG rendering with quiet zones | `js/renderer.js` |

## Data Models

### QRGeneratorOptions

```typescript
interface QRGeneratorOptions {
  text: string;                    // Input text or URL
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';  // Default: 'M'
  moduleSize: number;              // Pixels per module, 1-100, default: 10
}
```

### QRGenerationResult

```typescript
interface QRGenerationResult {
  success: boolean;
  imageDataUrl?: string;           // Base64 PNG data URL for display
  imageBlob?: Blob;                // PNG blob for download
  error?: string;                  // Error message if generation failed
  metadata?: {
    version: number;               // QR version used (1-40)
    moduleCount: number;           // Matrix dimension
    encodingMode: 'numeric' | 'alphanumeric' | 'byte';
    imageDimensions: { width: number; height: number };
  };
}
```

### ValidationResult

```typescript
interface ValidationResult {
  valid: boolean;
  error?: string;                  // Error message if validation failed
  byteLength?: number;             // UTF-8 byte length of input
}
```

## Detailed Design

### Input Validator (`js/validator.js`)

```javascript
/**
 * Validates user input for QR code generation.
 * @param {string} text - The user-provided input text or URL
 * @returns {ValidationResult} - Validation result with error details if invalid
 */
function validateInput(text) { }

/**
 * Validates module pixel size parameter.
 * @param {*} size - The user-provided module size value
 * @returns {ValidationResult} - Validation result
 */
function validateModuleSize(size) { }

/**
 * Validates error correction level parameter.
 * @param {string} level - The user-provided error correction level
 * @returns {ValidationResult} - Validation result
 */
function validateErrorCorrectionLevel(level) { }
```

Validation rules:
- Empty or whitespace-only strings → error
- UTF-8 byte length > 2953 → error
- Module size: must be integer in [1, 100]
- Error correction level: must be one of L, M, Q, H (case-insensitive)

### QR Encoder (`js/qr-encoder.js`)

```javascript
/**
 * Generates a QR code data matrix from validated input.
 * Uses the qrcode-generator library for ISO/IEC 18004 compliance.
 * @param {string} text - Validated input text
 * @param {string} errorCorrectionLevel - One of 'L', 'M', 'Q', 'H'
 * @returns {QRCodeData} - QR code matrix data including module array and version info
 */
function encodeQR(text, errorCorrectionLevel) { }

/**
 * Detects the optimal encoding mode for the given input.
 * Priority: Numeric > Alphanumeric > Byte
 * @param {string} text - Input text to analyze
 * @returns {'numeric' | 'alphanumeric' | 'byte'} - Selected encoding mode
 */
function detectEncodingMode(text) { }
```

The encoder wraps the `qrcode-generator` library (loaded via CDN), which handles:
- Version selection (smallest version that fits the data)
- Pattern generation (finder, alignment, timing)
- Data masking
- Error correction codeword generation

### Image Renderer (`js/renderer.js`)

```javascript
/**
 * Renders a QR code data matrix to a canvas element and returns image data.
 * @param {boolean[][]} modules - 2D array of module states (true = dark)
 * @param {number} moduleSize - Pixels per module (default: 10)
 * @param {number} quietZone - Quiet zone in modules (fixed: 4)
 * @returns {{ canvas: HTMLCanvasElement, dataUrl: string, blob: Promise<Blob> }}
 */
function renderQRCode(modules, moduleSize, quietZone) { }

/**
 * Calculates output image dimensions.
 * @param {number} moduleCount - QR matrix dimension (modules per side)
 * @param {number} moduleSize - Pixels per module
 * @param {number} quietZone - Quiet zone modules per side
 * @returns {{ width: number, height: number }}
 */
function calculateDimensions(moduleCount, moduleSize, quietZone) { }
```

Rendering approach:
- Create an offscreen canvas
- Fill with white (#FFFFFF) for background + quiet zone
- Draw black (#000000) squares for each dark module
- Export as PNG data URL for display and as Blob for download

### Controller (`js/app.js`)

```javascript
/**
 * Main generation flow triggered by form submission.
 * Orchestrates: validate → encode → render → display/download
 * @param {Event} event - Form submit event
 */
function handleGenerate(event) { }

/**
 * Handles QR code image download.
 * Creates a timestamped filename and triggers browser download.
 */
function handleDownload() { }

/**
 * Displays an error message to the user.
 * @param {string} message - Error message to display
 */
function showError(message) { }

/**
 * Displays the generated QR code image.
 * @param {string} dataUrl - PNG data URL of the QR code
 */
function displayQRCode(dataUrl) { }
```

### UI Layout (`index.html`)

```
┌─────────────────────────────────────────┐
│           QR Code Generator             │
├─────────────────────────────────────────┤
│  ┌───────────────────────────────────┐  │
│  │  Text/URL Input (textarea)        │  │
│  └───────────────────────────────────┘  │
│                                         │
│  Error Correction: [L] [M] [Q] [H]     │
│  Module Size: [____] px                 │
│                                         │
│  [ Generate QR Code ]                   │
│                                         │
├─────────────────────────────────────────┤
│  ┌───────────────────────────────────┐  │
│  │                                   │  │
│  │        QR Code Display            │  │
│  │        (Canvas/Image)             │  │
│  │                                   │  │
│  └───────────────────────────────────┘  │
│                                         │
│  [ Download PNG ]                       │
│                                         │
│  Version: X | Mode: byte | 210×210 px   │
└─────────────────────────────────────────┘
```

## Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Markup | HTML5 | Semantic structure, canvas API access |
| Styling | CSS3 | Responsive layout, no build step needed |
| Logic | Vanilla JavaScript (ES6+) | No framework overhead for a single-page tool |
| QR Encoding | `qrcode-generator` library (CDN) | Proven ISO/IEC 18004 implementation, lightweight (~15KB) |
| Image Output | HTML5 Canvas API | Native PNG export via `toDataURL()` and `toBlob()` |
| Download | Blob URL + anchor download attribute | Standard browser download mechanism |

## File Structure

```
qr-code-generator/
├── index.html          # Main HTML page
├── styles.css          # Application styles
├── js/
│   ├── app.js          # Controller / event handling
│   ├── validator.js    # Input validation logic
│   ├── qr-encoder.js   # QR encoding wrapper
│   └── renderer.js     # Canvas rendering logic
└── README.md           # Usage documentation
```

## Components and Interfaces

### InputValidator

**Purpose:** Validates user-provided text/URL input and configuration options before QR encoding.

**Interface:**
```javascript
// Validates the text input for QR code generation
// Returns: { valid: boolean, error?: string, byteLength?: number }
function validateInput(text: string): ValidationResult

// Validates module pixel size
// Returns: { valid: boolean, error?: string }
function validateModuleSize(size: any): ValidationResult

// Validates error correction level
// Returns: { valid: boolean, error?: string }
function validateErrorCorrectionLevel(level: string): ValidationResult
```

**Validation Rules:**
- `validateInput`: rejects empty strings, whitespace-only strings, and inputs > 2953 UTF-8 bytes
- `validateModuleSize`: accepts integers in [1, 100]; rejects non-integers, non-numeric, and out-of-range values
- `validateErrorCorrectionLevel`: accepts L, M, Q, H (case-insensitive); rejects all other values

### QREncoder

**Purpose:** Wraps the `qrcode-generator` library to produce a QR code data matrix from validated input.

**Interface:**
```javascript
// Encodes text into a QR code module matrix
// Returns: { modules: boolean[][], version: number, moduleCount: number, encodingMode: string }
// Throws: Error if input exceeds capacity at the given error correction level
function encodeQR(text: string, errorCorrectionLevel: string): QRCodeData

// Detects optimal encoding mode for input
// Returns: 'numeric' | 'alphanumeric' | 'byte'
function detectEncodingMode(text: string): string
```

**Behavior:**
- Automatically selects smallest QR version (1–40) for the input and error correction level
- Selects encoding mode by priority: Numeric > Alphanumeric > Byte
- Returns a 2D boolean array where `true` = dark module, `false` = light module

### ImageRenderer

**Purpose:** Renders a QR module matrix to an HTML5 Canvas and exports as PNG.

**Interface:**
```javascript
// Renders QR modules to canvas, returns image data
// Returns: { canvas: HTMLCanvasElement, dataUrl: string, blob: Promise<Blob> }
function renderQRCode(modules: boolean[][], moduleSize: number, quietZone: number): RenderResult

// Calculates final image dimensions
// Returns: { width: number, height: number }
function calculateDimensions(moduleCount: number, moduleSize: number, quietZone: number): Dimensions
```

**Rendering Spec:**
- Dark modules: #000000, Light modules/quiet zone: #FFFFFF
- Quiet zone: 4 modules on each side
- Image dimensions: `(moduleCount + 2 * quietZone) * moduleSize`

### AppController

**Purpose:** Orchestrates the generation pipeline and manages UI state.

**Interface:**
```javascript
// Handles form submission: validate → encode → render → display
function handleGenerate(event: Event): void

// Triggers PNG download with timestamped filename
function handleDownload(): void

// Shows error message in UI
function showError(message: string): void

// Displays generated QR code image
function displayQRCode(dataUrl: string): void
```

**Flow:**
1. Receive form submit event
2. Extract input values (text, error correction level, module size)
3. Validate all inputs via InputValidator
4. If invalid, show error and stop
5. Encode via QREncoder
6. Render via ImageRenderer
7. Display result and enable download button

## Key Design Decisions

1. **No build tooling** — The application runs directly in the browser with no bundler or transpilation step. This keeps the project simple and immediately usable by opening `index.html`.

2. **CDN-loaded QR library** — The `qrcode-generator` library is loaded from a CDN rather than vendored. This provides a well-tested ISO/IEC 18004 implementation without reinventing complex encoding logic.

3. **Canvas-based rendering** — Using the Canvas API for rendering gives precise pixel control for module sizing, quiet zones, and color. It also provides native PNG export methods.

4. **Client-side only** — No server is required. All processing happens in the browser, keeping user data private and eliminating deployment complexity.

5. **Module-based architecture** — Logic is separated into validator, encoder, and renderer modules for testability and clear responsibility boundaries, even without a module bundler (uses script tag loading order).

## Sequence Diagram

```
User          UI           Controller    Validator     Encoder      Renderer
 │             │               │             │            │            │
 │─ Enter text─▶             │             │            │            │
 │─ Set options─▶            │             │            │            │
 │─ Click Generate─▶         │             │            │            │
 │             │── submit ───▶│             │            │            │
 │             │               │── validate─▶│            │            │
 │             │               │◀── result ──│            │            │
 │             │               │                          │            │
 │             │               │── encode ───────────────▶│            │
 │             │               │◀── matrix ──────────────│            │
 │             │               │                                      │
 │             │               │── render ───────────────────────────▶│
 │             │               │◀── dataUrl/blob ────────────────────│
 │             │               │                                      │
 │             │◀── display ───│             │            │            │
 │◀── show QR──│               │             │            │            │
 │             │               │             │            │            │
 │─ Click Download─▶          │             │            │            │
 │             │── download ──▶│             │            │            │
 │◀── file ────│◀── trigger ──│             │            │            │
```

## Error Handling Strategy

| Error Condition | Source | User Feedback |
|----------------|--------|---------------|
| Empty/whitespace input | Validator | Red inline message below input field |
| Input too large (>2953 bytes) | Validator | Red inline message with byte count |
| Invalid module size | Validator | Red inline message below size input |
| Invalid error correction level | Validator | Red inline message (should not occur with radio buttons) |
| Encoding capacity exceeded | Encoder | Error banner above QR display area |
| Canvas rendering failure | Renderer | Error banner with retry suggestion |

All errors clear the QR display area and hide the download button.

## Accessibility Considerations

- Form labels associated with inputs via `for`/`id` attributes
- Error messages use `role="alert"` and `aria-live="assertive"` for screen reader announcement
- Radio buttons for error correction level grouped with `fieldset`/`legend`
- Generated QR code image has `alt` text describing its content
- Keyboard-navigable form controls and buttons
- Sufficient color contrast (WCAG AA) for all UI text
- Focus management: focus moves to error message or generated image after action

## Correctness Properties

### Property 1: Round-Trip Encoding

For any valid input `text`, encoding it to a QR matrix and decoding the rendered image must yield the original `text` unchanged.

**Validates: Requirements 2.4, 4.5**

### Property 2: Dimension Invariant

Output image pixel dimensions always equal `(moduleCount + 2 * quietZone) * moduleSize` for both width and height.

**Validates: Requirements 4.1, 5.5**

### Property 3: Mode Selection Determinism

The same input always selects the same encoding mode (Numeric > Alphanumeric > Byte priority).

**Validates: Requirements 6.4**

### Property 4: Version Minimality

The encoder always selects the smallest QR version capable of holding the input at the specified error correction level.

**Validates: Requirements 2.2**

### Property 5: Quiet Zone Guarantee

The rendered image always contains exactly 4 modules of white space on every side of the QR pattern.

**Validates: Requirements 4.3**

### Property 6: Validation Completeness

No input that fails validation can reach the encoder; no input that passes validation is rejected by the encoder (unless it exceeds QR capacity at the chosen error level).

**Validates: Requirements 1.1, 1.3, 1.4, 1.5, 2.5**

## Error Handling

| Error Condition | Component | Handling | User-Facing Message |
|----------------|-----------|----------|---------------------|
| Empty/whitespace input | InputValidator | Return ValidationResult with error | "Input must not be empty" |
| Input exceeds 2953 bytes | InputValidator | Return ValidationResult with error | "Input is too large (max 2953 bytes)" |
| Invalid module size (non-integer, out of range) | InputValidator | Return ValidationResult with error | "Module size must be an integer between 1 and 100" |
| Invalid error correction level | InputValidator | Return ValidationResult with error | "Error correction level must be L, M, Q, or H" |
| Input exceeds QR capacity at chosen EC level | QREncoder | Throw Error | "Input exceeds encoding capacity for error correction level {level}" |
| Canvas rendering failure | ImageRenderer | Throw Error | "Image rendering failed. Please try again." |
| Library load failure | CDN script tag | `onerror` handler | "QR code library failed to load. Check your internet connection." |

**Error Display Rules:**
- All errors are shown as red text in the error container with `role="alert"`
- QR display area is cleared when an error occurs
- Download button is hidden when an error is present
- Errors are cleared when the user modifies any input field

## Testing Strategy

### Unit Tests (with a test runner like Jest or Vitest if added later)

| Test Area | Test Cases |
|-----------|-----------|
| InputValidator | Empty string → error; whitespace-only → error; valid text → pass; 2954+ bytes → error; valid URL → pass |
| InputValidator (module size) | 0 → error; 1 → pass; 50 → pass; 100 → pass; 101 → error; "abc" → error; 3.5 → error |
| InputValidator (EC level) | "L"/"M"/"Q"/"H" → pass; "X" → error; "" → error; lowercase → pass (case-insensitive) |
| QREncoder (mode detection) | "12345" → numeric; "HELLO123" → alphanumeric; "hello" → byte; "http://x.com" → byte |
| QREncoder (encoding) | Short text → version 1-2; medium URL → version 3-6; max capacity → version 40 |
| ImageRenderer (dimensions) | moduleCount=21, size=10, quiet=4 → 290×290; moduleCount=25, size=5, quiet=4 → 165×165 |

### Integration Tests (manual or automated browser tests)

1. Generate QR for "Hello World" → scan with phone camera → verify decoded text matches
2. Generate QR for "https://example.com" → verify scannable and decodes to exact URL
3. Generate QR at each error correction level → verify all are scannable
4. Generate QR at module size 1 and 100 → verify correct pixel dimensions
5. Download generated QR → verify file is valid PNG with correct filename pattern

### Accessibility Tests

- Keyboard-only navigation through all form controls
- Screen reader announces error messages when they appear
- Focus order follows logical reading order
- All interactive elements have accessible names

## Performance Notes

- QR generation for typical inputs (URLs, short text) completes in < 50ms
- Canvas rendering for Version 40 at max module size (100px) produces a 17,700 × 17,700 image — this is an edge case; typical outputs are under 1000×1000px
- No debouncing needed since generation is triggered by explicit button click
- Blob creation for download is asynchronous to avoid blocking the main thread
