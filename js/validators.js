/**
 * Shared validation & normalization helpers for RCT Season 5.
 * Mirrors backend rules in backend/Code.gs (backend remains the source of truth).
 * Works in both browser (window.RCTValidators) and Node.js (module.exports) for testing.
 */
(function (globalScope) {
  "use strict";

  function normalizeText(value) {
    return String(value == null ? "" : value).trim().replace(/\s+/g, " ");
  }

  /**
   * Normalizes Indian mobile numbers to 10 digits (starting with 6-9).
   * Accepts formats like "9876543210", "+91 98765-43210", "09876543210", "919876543210".
   * Returns "" if invalid.
   */
  function normalizeIndianPhone(raw) {
    var digits = String(raw == null ? "" : raw).replace(/\D+/g, "");
    if (digits.length === 12 && digits.indexOf("91") === 0) {
      digits = digits.slice(2);
    } else if (digits.length === 11 && digits.indexOf("0") === 0) {
      digits = digits.slice(1);
    }
    if (/^[6-9]\d{9}$/.test(digits)) {
      return digits;
    }
    return "";
  }

  function validateFullName(raw) {
    var name = normalizeText(raw);
    if (!name) return { valid: false, value: "", error: "Please enter your full name." };
    if (name.length < 2) return { valid: false, value: name, error: "Full name must be at least 2 characters." };
    if (name.length > 80) return { valid: false, value: name, error: "Full name must be 80 characters or fewer." };
    if (!/^[A-Za-z][A-Za-z .'-]*$/.test(name)) {
      return { valid: false, value: name, error: "Please use letters, spaces, dots, apostrophes, or hyphens only." };
    }
    return { valid: true, value: name, error: "" };
  }

  function validatePhone(raw) {
    var normalized = normalizeIndianPhone(raw);
    if (!normalized) {
      return { valid: false, value: "", error: "Enter a valid 10-digit Indian mobile number (starting with 6, 7, 8, or 9)." };
    }
    return { valid: true, value: normalized, error: "" };
  }

  function validateWing(raw, allowedWings) {
    var wing = normalizeText(raw).toUpperCase();
    if (!wing || allowedWings.indexOf(wing) === -1) {
      return { valid: false, value: "", error: "Please select your wing from the list." };
    }
    return { valid: true, value: wing, error: "" };
  }

  function validateFlat(raw) {
    var flat = normalizeText(raw).toUpperCase();
    if (!flat) return { valid: false, value: "", error: "Please enter your flat number." };
    if (flat.length > 15 || !/^[A-Z0-9][A-Z0-9\-\/ ]{0,14}$/.test(flat)) {
      return { valid: false, value: flat, error: "Enter a valid flat number (letters, numbers, hyphen, or slash only)." };
    }
    return { valid: true, value: flat, error: "" };
  }

  function validateYesNo(raw, label) {
    var v = normalizeText(raw);
    if (v !== "Yes" && v !== "No") {
      return { valid: false, value: "", error: "Please choose Yes or No for " + label + "." };
    }
    return { valid: true, value: v, error: "" };
  }

  function validateFranchise(raw, prevSeasonValue, allowedFranchises) {
    if (prevSeasonValue !== "Yes") {
      return { valid: true, value: "N/A", error: "" };
    }
    var franchise = normalizeText(raw);
    if (!franchise || allowedFranchises.indexOf(franchise) === -1) {
      return { valid: false, value: "", error: "Please select your RCT Season 4 franchise." };
    }
    return { valid: true, value: franchise, error: "" };
  }

  function validateUpiRef(raw) {
    var ref = normalizeText(raw).toUpperCase().replace(/\s+/g, "");
    if (!ref) {
      return { valid: false, value: "", error: "Please enter your UPI Transaction ID / UTR number after paying ₹650." };
    }
    if (!/^[A-Z0-9-]{6,35}$/.test(ref)) {
      return { valid: false, value: ref, error: "UPI Ref / UTR must be 6 to 35 letters, digits, or hyphens (no spaces)." };
    }
    return { valid: true, value: ref, error: "" };
  }

  /**
   * Neutralizes potential spreadsheet formula injection characters for defense-in-depth.
   * Primary enforcement happens on the backend in Code.gs.
   */
  function neutralizeFormula(raw) {
    var s = String(raw == null ? "" : raw);
    if (/^[=+\-@\t\r]/.test(s)) {
      return "'" + s;
    }
    return s;
  }

  var api = {
    normalizeText: normalizeText,
    normalizeIndianPhone: normalizeIndianPhone,
    validateFullName: validateFullName,
    validatePhone: validatePhone,
    validateWing: validateWing,
    validateFlat: validateFlat,
    validateYesNo: validateYesNo,
    validateFranchise: validateFranchise,
    validateUpiRef: validateUpiRef,
    neutralizeFormula: neutralizeFormula
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.RCTValidators = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
