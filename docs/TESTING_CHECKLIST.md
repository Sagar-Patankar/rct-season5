# Testing Checklist — RCT Season 5 Portal

## Automated Tests (Local)

Run the unit test suite for validation, phone normalization, and formula-injection defense:

```bash
node tests/test_validators.js
```

## Manual End-to-End Tests (After Deployment)

### 1. Visual & Accessibility Checks
- [ ] Open portal on an Android phone, an iPhone, and a desktop browser.
- [ ] Official logo (`assets/rct-logo.png`) appears sharp with original proportions (no stretching/cropping).
- [ ] Official GPay QR (`assets/gpay-qr.png`) appears sharp on a white frame with zero overlays.
- [ ] Scan the GPay QR using GPay, PhonePe, and Paytm — confirm payee name and UPI prompt work cleanly.
- [ ] All buttons and radio cards are easy to tap (large height) and readable for elderly players.
- [ ] Keyboard navigation works (`Tab`, `Enter`, `Space`) with visible gold focus rings.

### 2. Form Validation & Conditional Logic
- [ ] Empty form submission highlights errors cleanly and scrolls/focuses the first invalid field.
- [ ] Phone inputs `9876543210`, `+91 98765-43210`, and `09876543210` all normalize to `9876543210`.
- [ ] Phone starting with `5` or shorter than 10 digits is rejected.
- [ ] Wing dropdown lists all 11 wings: `1A, 1B, 1C, 2A, 2B, 2C, 2D, 2E, 3A, 3B, 3C`.
- [ ] Selecting **Yes** for Season 4 reveals the 6-franchise dropdown and makes it required.
- [ ] Selecting **No** for Season 4 hides the dropdown and saves `N/A`.
- [ ] Empty or short (`< 6` chars) UPI Ref / UTR is rejected on the Payment page.

### 3. Backend, Duplicate & Race-Condition Checks
- [ ] `GET` request to your `/exec` URL returns `{"ok":true,"service":"RCT Season 5 Registration API","status":"online"}`.
- [ ] Submitting a valid registration creates a row with all 13 columns properly aligned.
- [ ] `Timestamp` is in IST (`Asia/Kolkata`).
- [ ] `Registration ID` follows `RCT5-0001`, `RCT5-0002`, etc.
- [ ] `Phone` and `UPI Reference` remain plain text (no scientific notation like `4.32E+11`).
- [ ] `Fee` is `650`, `Payment Status` is `Pending Verification`, `Registration Status` is `Pending Payment Verification`.
- [ ] Submitting the same mobile number again (even formatted differently with `+91`) is rejected with `DUPLICATE_PHONE`.
- [ ] Submitting a different mobile number with an already-used UTR is rejected with `DUPLICATE_UTR`.
- [ ] Double-clicking the Submit button quickly only creates **one** row.
- [ ] Submitting a crafted payload via `curl` with `fee: 1` or `paymentStatus: "Verified"` still stores `650` and `Pending Verification`.

### 4. WhatsApp Handoff & Error Recovery
- [ ] Success screen displays the Registration ID and **Copy ID** copies it cleanly.
- [ ] **Send on WhatsApp for Verification** opens WhatsApp with the organiser number and pre-filled message containing Registration ID, name, mobile, wing/flat, and UTR.
- [ ] Turning on Airplane Mode during submit shows a clear retry message while preserving entered details.
