/**
 * Controller module for QR Code Generator.
 * Orchestrates validation → encoding → rendering → display/download flow.
 */

(function () {
  'use strict';

  // DOM references
  var form = document.getElementById('qr-form');
  var textInput = document.getElementById('qr-input');
  var moduleSizeInput = document.getElementById('module-size');
  var generateBtn = document.getElementById('generate-btn');
  var errorContainer = document.getElementById('error-container');
  var qrDisplay = document.getElementById('qr-display');
  var downloadBtn = document.getElementById('download-btn');
  var metadataDisplay = document.getElementById('qr-metadata');
  var ecRadios = document.querySelectorAll('input[name="ec-level"]');

  // State to hold the current blob for download
  var currentBlob = null;

  /**
   * Displays an error message to the user.
   * Clears QR display and hides download button.
   * @param {string} message - Error message to display
   */
  function showError(message) {
    errorContainer.textContent = message;
    qrDisplay.innerHTML = '';
    downloadBtn.hidden = true;
    metadataDisplay.textContent = '';
    currentBlob = null;
    // Move focus to error container for accessibility
    errorContainer.focus();
  }

  /**
   * Clears any displayed error messages.
   */
  function clearError() {
    errorContainer.textContent = '';
  }

  /**
   * Displays the generated QR code image at full resolution.
   * Clears any error messages and shows the download button.
   * @param {string} dataUrl - PNG data URL of the QR code
   */
  function displayQRCode(dataUrl, inputText) {
    clearError();
    qrDisplay.innerHTML = '';

    var img = document.createElement('img');
    img.src = dataUrl;
    // Set meaningful alt text describing the QR code content
    var truncatedInput = inputText && inputText.length > 50
      ? inputText.substring(0, 50) + '...'
      : (inputText || '');
    img.alt = 'QR code encoding: ' + truncatedInput;
    img.style.maxWidth = '100%';
    img.style.height = 'auto';
    qrDisplay.appendChild(img);

    downloadBtn.hidden = false;

    // Move focus to QR display area after successful generation
    qrDisplay.focus();
  }

  /**
   * Displays metadata about the generated QR code.
   * @param {number} version - QR code version (1-40)
   * @param {string} encodingMode - Encoding mode used (numeric, alphanumeric, byte)
   * @param {{ width: number, height: number }} dimensions - Image dimensions
   */
  function displayMetadata(version, encodingMode, dimensions) {
    metadataDisplay.textContent =
      'Version: ' + version +
      ' | Mode: ' + encodingMode +
      ' | ' + dimensions.width + '×' + dimensions.height + ' px';
  }

  /**
   * Gets the currently selected error correction level from radio buttons.
   * @returns {string} - The selected EC level (L, M, Q, or H)
   */
  function getSelectedECLevel() {
    for (var i = 0; i < ecRadios.length; i++) {
      if (ecRadios[i].checked) {
        return ecRadios[i].value;
      }
    }
    return 'M'; // default
  }

  /**
   * Main generation flow triggered by form submission.
   * Orchestrates: validate → encode → render → display/download
   * @param {Event} event - Form submit event
   */
  function handleGenerate(event) {
    event.preventDefault();

    // Guard: check if QR library loaded successfully
    if (typeof qrcode === 'undefined') {
      showError('QR code library is not available. Please check your internet connection and reload the page.');
      return;
    }

    var text = textInput.value;
    var moduleSize = parseInt(moduleSizeInput.value, 10);
    var ecLevel = getSelectedECLevel();

    // Validate input text
    var inputResult = validateInput(text);
    if (!inputResult.valid) {
      showError(inputResult.error);
      return;
    }

    // Validate module size
    var sizeResult = validateModuleSize(moduleSize);
    if (!sizeResult.valid) {
      showError(sizeResult.error);
      return;
    }

    // Validate error correction level
    var ecResult = validateErrorCorrectionLevel(ecLevel);
    if (!ecResult.valid) {
      showError(ecResult.error);
      return;
    }

    // Encode
    var qrData;
    try {
      qrData = encodeQR(text, ecLevel);
    } catch (e) {
      showError(e.message);
      return;
    }

    // Render
    var renderResult;
    try {
      renderResult = renderQRCode(qrData.modules, moduleSize, 4);
    } catch (e) {
      showError(e.message);
      return;
    }

    // Display QR code
    displayQRCode(renderResult.dataUrl, text);

    // Store blob for download
    renderResult.blob.then(function (blob) {
      currentBlob = blob;
    }).catch(function () {
      currentBlob = null;
    });

    // Calculate and display metadata
    var dimensions = calculateDimensions(qrData.moduleCount, moduleSize, 4);
    displayMetadata(qrData.version, qrData.encodingMode, dimensions);
  }

  /**
   * Handles QR code image download.
   * Creates a timestamped filename and triggers browser download.
   */
  function handleDownload() {
    if (!currentBlob) {
      return;
    }

    // Generate UTC timestamp in format YYYYMMDD-HHmmss
    var now = new Date();
    var year = now.getUTCFullYear();
    var month = String(now.getUTCMonth() + 1).padStart(2, '0');
    var day = String(now.getUTCDate()).padStart(2, '0');
    var hours = String(now.getUTCHours()).padStart(2, '0');
    var minutes = String(now.getUTCMinutes()).padStart(2, '0');
    var seconds = String(now.getUTCSeconds()).padStart(2, '0');

    var timestamp = year + month + day + '-' + hours + minutes + seconds;
    var filename = 'qrcode-' + timestamp + '.png';

    // Create download link and trigger
    var url = URL.createObjectURL(currentBlob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Shows the selected error correction level to the user in the UI.
   */
  function updateECLevelDisplay() {
    var level = getSelectedECLevel();
    var descriptions = {
      L: 'L (7% recovery)',
      M: 'M (15% recovery)',
      Q: 'Q (25% recovery)',
      H: 'H (30% recovery)'
    };
    var legend = form.querySelector('fieldset legend');
    if (legend) {
      legend.textContent = 'Error Correction Level — ' + descriptions[level];
    }
  }

  // --- Event Listeners ---

  // Form submit → handleGenerate
  form.addEventListener('submit', handleGenerate);

  // Download button click → handleDownload
  downloadBtn.addEventListener('click', handleDownload);

  // Input changes → clear errors
  textInput.addEventListener('input', clearError);
  moduleSizeInput.addEventListener('input', clearError);

  // EC level radio changes → clear errors and update display
  for (var i = 0; i < ecRadios.length; i++) {
    ecRadios[i].addEventListener('change', function () {
      clearError();
      updateECLevelDisplay();
    });
  }

  // Initialize EC level display
  updateECLevelDisplay();

  // Expose functions globally for testing purposes
  window.handleGenerate = handleGenerate;
  window.handleDownload = handleDownload;
  window.showError = showError;
  window.displayQRCode = displayQRCode;

})();
