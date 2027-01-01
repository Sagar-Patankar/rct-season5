# Security Audit — RCT Season 5 Registration Portal

## Controls Implemented

| Threat / Risk | Mitigation in Place |
|---|---|
| **Public exposure of player database** | Google Sheet remains private (`Restricted`). Only `backend/Code.gs` runs as `Me` and exposes a write-only `doPost` endpoint plus a non-sensitive `doGet` health check. |
| **Secret leakage in frontend** | Zero API keys, Spreadsheet IDs, OAuth tokens, or passwords stored in `index.html`, `css/`, or `js/`. `js/config.js` holds only public URL, WhatsApp contact number, fee display, and dropdown lists. |
| **Duplicate registrations / race conditions** | `LockService.getScriptLock()` acquires an exclusive lock (`tryLock(20000)`) before reading existing rows, checking duplicates (both normalized 10-digit phone and UPI Ref/UTR), generating the sequential `RCT5-XXXX` ID, and appending the row. |
| **Client-side validation bypass** | Every field (name, phone, wing allowlist, flat, Season 4 Yes/No, franchise allowlist, captaincy Yes/No, UTR format) is re-validated on the server inside `validatePayload_()`. |
| **Tampered payment amount / status** | Frontend does not send authoritative fee or status values. Backend hardcodes `Fee = 650`, `Payment Status = "Pending Verification"`, and `Registration Status = "Pending Payment Verification"`. |
| **Spreadsheet formula injection (CSV/Sheet DDE)** | `safeCell_()` prefixes values beginning with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'`. Phone, Flat, and UTR are stored via `safeTextCell_()` with `@` plain-text column formatting to preserve digits and prevent scientific notation. |
| **XSS (Cross-Site Scripting)** | Frontend renders all user-supplied values exclusively with `textContent` (never `innerHTML`). |
| **Double submissions** | Submit button disables immediately on click and `state.isSubmitting` blocks concurrent submits; backend duplicate lock provides hard server-side guarantee. |
| **CORS preflight breakage** | Requests use `Content-Type: text/plain;charset=utf-8` so browsers skip `OPTIONS` preflight (which Google Apps Script does not handle). |
| **Error information disclosure** | Full stack traces are written only to private Apps Script logs (`console.error`); clients receive safe, human-readable error codes/messages. |

## Residual Limitations (Honest Assessment)

1. **No automated bank reconciliation (by design):** Because there is no paid payment gateway (e.g., Razorpay), a player could submit a fake or wrong UTR. The portal deliberately marks all payments as `Pending Verification` until the organiser manually matches the UTR and ₹650 credit against their GPay / bank statement.
2. **Public Apps Script endpoint spam:** Since the Web App must allow `Anyone` to post without Google login, an abusive caller could attempt spam submissions (though duplicate phone/UTR checks block repeats). If spam ever occurs, temporarily disable the deployment or rotate to a new deployment URL.
3. **Google Apps Script quotas:** Standard free consumer Google accounts handle hundreds to a few thousand tournament registrations comfortably, with ~30 concurrent executions. `SERVER_BUSY` gracefully asks players to retry during rare bursts.
4. **No live deployment verified yet:** Actual deployment, live CORS testing, and real payment verification must be performed by the organiser using `docs/DEPLOYMENT_GUIDE.md` and `docs/TESTING_CHECKLIST.md`.
