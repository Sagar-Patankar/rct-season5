/**
 * Royal Championship Trophy — Season 5 (RCT5)
 * Google Apps Script Backend API & Google Sheets Database Layer
 *
 * Deployment Settings:
 *   Execute as: Me (organiser Google account)
 *   Who has access: Anyone
 *
 * Security notes:
 * - Never share the underlying Google Sheet publicly.
 * - All validation, fee enforcement, timestamps, ID generation, and duplicate checks
 *   happen server-side inside a ScriptLock to prevent race conditions.
 * - Spreadsheet formula injection is neutralized before writing cells.
 */

const SHEET_NAME = "Registrations";
const REGISTRATION_FEE = 650;
const TIMEZONE = "Asia/Kolkata";
const LOCK_WAIT_MS = 20000;
const ID_PREFIX = "RCT5-";

const HEADERS = [
  "Timestamp",
  "Registration ID",
  "Player Name",
  "Phone",
  "Wing",
  "Flat",
  "Previous Season Participation",
  "Previous Franchise",
  "Captaincy Interest",
  "Fee",
  "UPI Reference",
  "Payment Status",
  "Registration Status"
];

const ALLOWED_WINGS = [
  "1A", "1B", "1C",
  "2A", "2B", "2C", "2D", "2E",
  "3A", "3B", "3C"
];

const ALLOWED_FRANCHISES = [
  "Team RRR led by Guru G (Season 4 winners)",
  "Team Baazigar led by Aakash S (runners-up)",
  "Team Swarajya Titans led by Sharad P (second runners-up)",
  "Team Legends led by Jedesh KP",
  "Team Shiledars led by Pankaj More",
  "Team Royal Park Patricians led by Pratik Y"
];

/**
 * Run this function ONCE from the Apps Script editor to initialize the sheet cleanly.
 */
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  // Write headers if row 1 is empty
  const existing = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  const isEmpty = existing.every(function (v) { return v === ""; });
  if (isEmpty) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }

  // Format header row
  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange
    .setBackground("#0c1322")
    .setFontColor("#f2d472")
    .setFontWeight("bold")
    .setWrap(true)
    .setVerticalAlignment("middle");
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 36);

  // Force plain text format on Phone (D), Flat (F), and UPI Reference (K)
  // so Google Sheets preserves digits and never converts UTR to scientific notation.
  const maxRows = Math.max(sheet.getMaxRows(), 1000);
  sheet.getRange(2, 4, maxRows - 1, 1).setNumberFormat("@");
  sheet.getRange(2, 6, maxRows - 1, 1).setNumberFormat("@");
  sheet.getRange(2, 11, maxRows - 1, 1).setNumberFormat("@");

  // Helpful admin dropdown validation for Payment Status (L) and Registration Status (M)
  const paymentRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Pending Verification", "Verified", "Rejected", "Refunded"], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 12, maxRows - 1, 1).setDataValidation(paymentRule);

  const regRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Pending Payment Verification", "Confirmed", "Waitlisted", "Cancelled"], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 13, maxRows - 1, 1).setDataValidation(regRule);

  sheet.autoResizeColumns(1, HEADERS.length);
  return "RCT Season 5 sheet initialized successfully.";
}

/**
 * Minimal health check endpoint. Never returns player data or sheet details.
 */
function doGet() {
  return jsonResponse({
    ok: true,
    service: "RCT Season 5 Registration API",
    status: "online"
  });
}

/**
 * Primary registration endpoint.
 * Accepts JSON string sent as text/plain (avoids browser CORS preflight issues).
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  let lockAcquired = false;

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({
        ok: false,
        code: "INVALID_REQUEST",
        message: "No registration data was received. Please try again."
      });
    }

    let raw;
    try {
      raw = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({
        ok: false,
        code: "INVALID_JSON",
        message: "Invalid request format. Please refresh the page and try again."
      });
    }

    // 1. Validate & normalize every field server-side (never trust frontend)
    const validated = validatePayload_(raw);
    if (!validated.ok) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        message: validated.message
      });
    }

    // 2. Acquire exclusive script lock to prevent race conditions on duplicates & IDs
    lockAcquired = lock.tryLock(LOCK_WAIT_MS);
    if (!lockAcquired) {
      return jsonResponse({
        ok: false,
        code: "SERVER_BUSY",
        message: "Many players are registering at the same moment. Please tap Submit Registration again in a few seconds."
      });
    }

    const sheet = getRegistrationsSheet_();
    const lastRow = sheet.getLastRow();

    // 3. Server-side duplicate lookup (Phone column D, UPI Ref column K, Reg ID column B)
    let maxSeq = 0;
    if (lastRow >= 2) {
      const dataRange = sheet.getRange(2, 2, lastRow - 1, 10).getDisplayValues();
      // Indexes relative to column B (index 0):
      // 0 = Registration ID (B), 2 = Phone (D), 9 = UPI Reference (K)
      for (let i = 0; i < dataRange.length; i++) {
        const existingId = String(dataRange[i][0] || "").trim();
        const existingPhone = normalizeIndianPhone_(dataRange[i][2]);
        const existingUtr = String(dataRange[i][9] || "").trim().toUpperCase().replace(/^'/, "");

        if (existingPhone && existingPhone === validated.data.phone) {
          return jsonResponse({
            ok: false,
            code: "DUPLICATE_PHONE",
            message: "This mobile number (+91 " + validated.data.phone + ") is already registered for RCT Season 5. Contact the organiser if you need help."
          });
        }

        if (existingUtr && existingUtr === validated.data.upiRef) {
          return jsonResponse({
            ok: false,
            code: "DUPLICATE_UTR",
            message: "This UPI Transaction ID / UTR has already been submitted. Please check your payment app or contact the organiser."
          });
        }

        const match = existingId.match(/^RCT5-(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxSeq) maxSeq = num;
        }
      }
    }

    // 4. Generate server timestamp & sequential unique Registration ID
    const timestamp = Utilities.formatDate(new Date(), TIMEZONE, "yyyy-MM-dd HH:mm:ss");
    const registrationId = ID_PREFIX + String(maxSeq + 1).padStart(4, "0");

    // 5. Build row with formula-injection protection and authoritative server values
    const row = [
      timestamp,
      registrationId,
      safeCell_(validated.data.fullName),
      safeTextCell_(validated.data.phone),
      safeCell_(validated.data.wing),
      safeTextCell_(validated.data.flat),
      safeCell_(validated.data.prevSeason),
      safeCell_(validated.data.prevFranchise),
      safeCell_(validated.data.captaincy),
      REGISTRATION_FEE,                 // Hardcoded server-side; never trust frontend fee
      safeTextCell_(validated.data.upiRef),
      "Pending Verification",           // Never trust frontend payment claims
      "Pending Payment Verification"    // Admin confirms manually after checking bank statement
    ];

    sheet.appendRow(row);
    SpreadsheetApp.flush();

    return jsonResponse({
      ok: true,
      registrationId: registrationId,
      playerName: validated.data.fullName,
      phone: validated.data.phone,
      wing: validated.data.wing,
      flat: validated.data.flat,
      upiRef: validated.data.upiRef,
      fee: REGISTRATION_FEE,
      paymentStatus: "Pending Verification",
      registrationStatus: "Pending Payment Verification",
      timestamp: timestamp
    });
  } catch (err) {
    // Log full detail privately for organiser; return safe generic message to client
    console.error("doPost error:", err && err.stack ? err.stack : err);
    return jsonResponse({
      ok: false,
      code: "SERVER_ERROR",
      message: "Something went wrong on our side. Please retry in a moment or contact the organiser."
    });
  } finally {
    if (lockAcquired) {
      lock.releaseLock();
    }
  }
}

/* ==================== Validation & Sanitization Helpers ==================== */

function getRegistrationsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    setupSheet();
    sheet = ss.getSheetByName(SHEET_NAME);
  }
  return sheet;
}

function validatePayload_(raw) {
  if (!raw || typeof raw !== "object") {
    return { ok: false, message: "Invalid registration payload." };
  }

  const fullName = cleanText_(raw.fullName);
  if (!fullName || fullName.length < 2 || fullName.length > 80 || !/^[A-Za-z][A-Za-z .'-]*$/.test(fullName)) {
    return { ok: false, message: "Please enter a valid full name (2–80 letters)." };
  }

  const phone = normalizeIndianPhone_(raw.phone);
  if (!phone) {
    return { ok: false, message: "Please enter a valid 10-digit Indian mobile number." };
  }

  const wing = cleanText_(raw.wing).toUpperCase();
  if (ALLOWED_WINGS.indexOf(wing) === -1) {
    return { ok: false, message: "Please select a valid wing." };
  }

  const flat = cleanText_(raw.flat).toUpperCase();
  if (!flat || flat.length > 15 || !/^[A-Z0-9][A-Z0-9\-\/ ]{0,14}$/.test(flat)) {
    return { ok: false, message: "Please enter a valid flat number." };
  }

  const prevSeason = cleanText_(raw.prevSeason);
  if (prevSeason !== "Yes" && prevSeason !== "No") {
    return { ok: false, message: "Please indicate whether you participated in RCT Season 4." };
  }

  let prevFranchise = "N/A";
  if (prevSeason === "Yes") {
    prevFranchise = cleanText_(raw.prevFranchise);
    if (ALLOWED_FRANCHISES.indexOf(prevFranchise) === -1) {
      return { ok: false, message: "Please select a valid RCT Season 4 franchise." };
    }
  }

  const captaincy = cleanText_(raw.captaincy);
  if (captaincy !== "Yes" && captaincy !== "No") {
    return { ok: false, message: "Please indicate your captaincy interest (Yes or No)." };
  }

  const upiRef = cleanText_(raw.upiRef).toUpperCase().replace(/\s+/g, "");
  if (!upiRef || !/^[A-Z0-9-]{6,35}$/.test(upiRef)) {
    return { ok: false, message: "Please enter a valid UPI Transaction ID / UTR (6–35 alphanumeric characters)." };
  }

  return {
    ok: true,
    data: {
      fullName: fullName,
      phone: phone,
      wing: wing,
      flat: flat,
      prevSeason: prevSeason,
      prevFranchise: prevFranchise,
      captaincy: captaincy,
      upiRef: upiRef
    }
  };
}

function cleanText_(val) {
  return String(val == null ? "" : val).trim().replace(/\s+/g, " ");
}

function normalizeIndianPhone_(raw) {
  let digits = String(raw == null ? "" : raw).replace(/\D+/g, "");
  if (digits.length === 12 && digits.indexOf("91") === 0) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.indexOf("0") === 0) {
    digits = digits.slice(1);
  }
  return /^[6-9]\d{9}$/.test(digits) ? digits : "";
}

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR).
 */
function safeCell_(val) {
  const s = String(val == null ? "" : val);
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

/**
 * Forces plain-text storage with leading apostrophe so Sheets never strips
 * leading zeros or formats 12-digit UTR numbers in scientific notation.
 */
function safeTextCell_(val) {
  const s = String(val == null ? "" : val);
  return "'" + s;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
