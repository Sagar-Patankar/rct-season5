# Maintenance & Troubleshooting Guide

## Daily Organiser Workflow: Verifying Payments

1. When a player messages you on WhatsApp with their **Registration ID** and **UPI Ref / UTR**:
   - Open your GPay / bank app and verify the exact **₹650** credit matching that UTR.
   - Open the private Google Sheet (`Registrations` tab).
   - Search (`Ctrl+F` / `Cmd+F`) for the player's `Registration ID` or `Phone`.
   - Change **Payment Status** (Column L) from `Pending Verification` to **`Verified`**.
   - Change **Registration Status** (Column M) from `Pending Payment Verification` to **`Confirmed`**.
   - Reply to the player on WhatsApp confirming their spot.
2. If the UTR is invalid or no ₹650 credit arrived:
   - Set Payment Status to `Rejected` and message the player to verify their transaction.

## Troubleshooting Common Issues

| Symptom | Likely Cause | Fix |
|---|---|---|
| "Portal Setup Incomplete" banner on Submit | `APPS_SCRIPT_URL` in `js/config.js` is still the placeholder | Paste the live Web App URL ending in `/exec` into `js/config.js` and re-upload to GitHub Pages. |
| "Network Error" after submitting | Script deployed with *Who has access* set to *Only myself* | In Apps Script: **Deploy → Manage deployments → Edit → Who has access: Anyone → New version → Deploy**. |
| Code changes in `Code.gs` don't take effect | Editing without publishing a new version | Create a **New version** under **Deploy → Manage deployments**. |
| Logo or GPay QR shows dashed placeholder | Missing file or mismatched filename/extension | Ensure exact paths `assets/rct-logo.png` and `assets/gpay-qr.png` exist in the deployed repo. |
| Duplicate player complains after changing phone format | Should not happen — backend normalizes `+91`, `0`, spaces, dashes | Check Column D in the Sheet; ensure no accidental extra text was typed into the cell manually. |
| Row numbers / IDs after deleting a test row | `Code.gs` scans max existing `RCT5-XXXX` ID | Safe to delete test rows at the bottom before going live; IDs resume from `0001`. |

## Backups & End-of-Season Rollover

- **Weekly Backup:** In Google Sheets, click **File → Download → Comma Separated Values (.csv)** and store in a private organiser folder.
- **Season 6 Reuse:** Duplicate the Google Sheet, rename `ID_PREFIX` to `"RCT6-"`, update `TOURNAMENT_NAME`, `REGISTRATION_FEE`, `SEASON_4_FRANCHISES` (to Season 5 franchises), and swap `assets/rct-logo.png` and `assets/gpay-qr.png`.
