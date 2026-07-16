# Requirements Document

## Introduction

A QR Code generator that encodes text and URLs into QR code images. The system accepts user input (plain text or URLs), generates a valid QR code representation, and provides the resulting image for download or display. The generator supports configurable options such as error correction level and output size.

## Glossary

- **QR_Code_Generator**: The system responsible for encoding input data into QR code matrix representations and rendering them as images.
- **Input_Validator**: The component responsible for validating user-provided text or URL input before encoding.
- **QR_Encoder**: The component that converts validated input into a QR code data matrix following the QR code specification (ISO/IEC 18004).
- **Image_Renderer**: The component that converts a QR code data matrix into a visual image output.
- **Error_Correction_Level**: The level of redundancy built into the QR code. Valid levels are L (7%), M (15%), Q (25%), and H (30%) recovery capacity.
- **Module**: A single black or white square unit within a QR code matrix.
- **Quiet_Zone**: The mandatory blank margin surrounding the QR code pattern required for reliable scanning.

## Requirements

### Requirement 1: Accept Text Input

**User Story:** As a user, I want to provide text or a URL to the QR code generator, so that it can be encoded into a scannable QR code.

#### Acceptance Criteria

1. WHEN a user provides a non-empty text string containing at least one non-whitespace character, THE Input_Validator SHALL accept the input and pass it to the QR_Encoder for encoding.
2. WHEN a user provides a URL string that conforms to RFC 3986 URI syntax and begins with a scheme of "http" or "https", THE Input_Validator SHALL accept the input and pass it to the QR_Encoder for encoding.
3. IF the user provides an empty string, THEN THE Input_Validator SHALL return an error indicating that input must not be empty.
4. IF the user provides input whose UTF-8 encoded byte length exceeds 2953 bytes, THEN THE Input_Validator SHALL return an error indicating the input is too large.
5. IF the user provides a string containing only whitespace characters, THEN THE Input_Validator SHALL return an error indicating that input must contain at least one non-whitespace character.

### Requirement 2: Encode Input into QR Code Matrix

**User Story:** As a user, I want my input to be encoded into a valid QR code data matrix, so that any standard QR code reader can decode it.

#### Acceptance Criteria

1. WHEN valid input is provided, THE QR_Encoder SHALL generate a QR code data matrix conforming to ISO/IEC 18004.
2. THE QR_Encoder SHALL select the smallest QR code version (1–40) capable of encoding the provided input at the specified Error_Correction_Level.
3. THE QR_Encoder SHALL include required pattern elements: finder patterns, alignment patterns, timing patterns, format information, and version information (for versions 7–40), and SHALL apply a data mask pattern as specified by ISO/IEC 18004.
4. WHEN encoding is complete, THE QR_Encoder SHALL produce a data matrix that any ISO/IEC 18004-compliant reader can decode to recover the original input without data loss (round-trip property).
5. IF the provided input cannot be encoded within any QR code version (1–40) at the specified Error_Correction_Level, THEN THE QR_Encoder SHALL return an error indicating that the input exceeds the encoding capacity for the selected error correction level.

### Requirement 3: Configure Error Correction Level

**User Story:** As a user, I want to choose an error correction level for my QR code, so that I can balance between data density and scan reliability.

#### Acceptance Criteria

1. THE QR_Code_Generator SHALL support Error_Correction_Level values of L, M, Q, and H.
2. WHEN no Error_Correction_Level is specified by the user, THE QR_Code_Generator SHALL default to Error_Correction_Level M.
3. WHEN a valid Error_Correction_Level is specified, THE QR_Encoder SHALL apply that level during encoding such that the generated QR code can be decoded correctly when up to the corresponding maximum error percentage is obscured (L: 7%, M: 15%, Q: 25%, H: 30%).
4. IF an invalid Error_Correction_Level value is specified, THEN THE QR_Code_Generator SHALL reject the input and return an error message indicating the valid options are L, M, Q, and H, without generating a QR code.
5. WHEN a valid Error_Correction_Level is specified, THE QR_Code_Generator SHALL display the currently selected Error_Correction_Level to the user within 1 second of selection.

### Requirement 4: Render QR Code as Image

**User Story:** As a user, I want the QR code to be rendered as a downloadable image, so that I can use it in documents, websites, or printed materials.

#### Acceptance Criteria

1. WHEN a QR code data matrix is generated, THE Image_Renderer SHALL produce a valid PNG image file with dimensions equal to (matrix_module_count + 2 × Quiet_Zone_modules) × module_pixel_size in both width and height.
2. THE Image_Renderer SHALL render each Module as a square of configurable pixel size (default: 10 pixels per module).
3. THE Image_Renderer SHALL include a Quiet_Zone of exactly 4 modules on all sides of the QR code pattern, rendered in the same color as light modules.
4. THE Image_Renderer SHALL render dark modules as black (#000000) and light modules as white (#FFFFFF).
5. WHEN a QR code image is rendered, THE Image_Renderer SHALL produce an image that is decodable by a standard QR code reader to yield the original input.
6. IF the Image_Renderer fails to produce a valid PNG image, THEN THE Image_Renderer SHALL return an error indicating that image rendering failed without producing a partial or corrupted file.

### Requirement 5: Configure Output Size

**User Story:** As a user, I want to specify the output image size, so that the generated QR code fits my intended use case.

#### Acceptance Criteria

1. WHEN a module pixel size is specified as an integer between 1 and 100 (inclusive), THE Image_Renderer SHALL render each Module as a square of exactly that many pixels per side.
2. WHEN no module pixel size is specified, THE Image_Renderer SHALL use the default of 10 pixels per module.
3. IF a module pixel size value outside the integer range 1–100 is specified, THEN THE Image_Renderer SHALL reject the value and return an error indicating that module pixel size must be an integer between 1 and 100.
4. IF a non-integer or non-numeric module pixel size value is provided, THEN THE Image_Renderer SHALL return an error indicating that module pixel size must be an integer between 1 and 100.
5. WHEN a valid module pixel size is applied, THE Image_Renderer SHALL produce an output image whose total width and height in pixels equal the module pixel size multiplied by the sum of the QR code matrix dimension and the Quiet_Zone on both sides.

### Requirement 6: Support Multiple Encoding Modes

**User Story:** As a user, I want the generator to automatically select the most efficient encoding mode, so that the QR code uses the smallest possible version.

#### Acceptance Criteria

1. WHEN the input contains only digits (0–9), THE QR_Encoder SHALL use Numeric encoding mode.
2. WHEN the input contains only characters in the alphanumeric set (0–9, A–Z, space, $, %, *, +, -, ., /, :), THE QR_Encoder SHALL use Alphanumeric encoding mode.
3. WHEN the input contains characters outside the alphanumeric set, THE QR_Encoder SHALL use Byte encoding mode with UTF-8 character encoding.
4. THE QR_Encoder SHALL select encoding modes in priority order: Numeric (highest priority), Alphanumeric, Byte (lowest priority), choosing the highest-priority mode whose character set contains all input characters.
5. IF the input exceeds the capacity of the selected encoding mode at the specified Error_Correction_Level across all QR code versions (1–40), THEN THE QR_Encoder SHALL return an error indicating that the input is too large for the selected error correction level.

### Requirement 7: Provide QR Code for Display and Download

**User Story:** As a user, I want to view the generated QR code and download it, so that I can verify it before using it.

#### Acceptance Criteria

1. WHEN a QR code image is generated, THE QR_Code_Generator SHALL display the image to the user at its full rendered resolution as produced by the Image_Renderer.
2. WHEN a QR code image is generated, THE QR_Code_Generator SHALL provide a download option that delivers the image as a PNG file with identical content to the displayed image.
3. THE QR_Code_Generator SHALL name the downloaded file using the pattern "qrcode-{timestamp}.png" where timestamp is the generation time formatted as "YYYYMMDD-HHmmss" in UTC (e.g., "qrcode-20240115-103045.png").
4. IF QR code image generation fails, THEN THE QR_Code_Generator SHALL display an error message indicating the generation failure and SHALL NOT offer a download option.
5. WHEN the download option is activated, THE QR_Code_Generator SHALL initiate the file download within 2 seconds of user interaction.
