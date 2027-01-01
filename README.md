# Royal Championship Trophy — Season 5 (RCT5) Registration Portal

A lightweight, zero-cost, production-ready registration portal built with **vanilla HTML/CSS/JS**, **Google Apps Script**, and **Google Sheets** — designed for free static hosting on GitHub Pages.

## Project Structure

- `index.html` — Responsive, accessible 4-view portal (Welcome, Registration, Payment, Success)
- `css/styles.css` — Dark navy/black & metallic gold royal cricket aesthetic with large, elderly-friendly controls
- `js/config.js` — Non-secret configuration (Apps Script URL, organiser WhatsApp number, fee, wings, franchises)
- `js/validators.js` — Client-side validation & Indian phone normalization (mirrors backend rules)
- `js/app.js` — Navigation, conditional Season 4 franchise logic, retry-safe submission, double-submit guard, WhatsApp handoff
- `assets/README_ASSETS.md` — Drop-in instructions for unmodified `rct-logo.png` and `gpay-qr.png`
- `backend/Code.gs` — Google Apps Script API (`LockService` duplicate protection, server-side validation, formula-injection neutralization, IST timestamps, sequential `RCT5-XXXX` IDs)
- `tests/test_validators.js` — Automated Node.js unit tests
- `docs/DEPLOYMENT_GUIDE.md` — Step-by-step setup & hosting guide
- `docs/SECURITY_AUDIT.md` — Security controls & residual risk notes
- `docs/TESTING_CHECKLIST.md` — Manual & automated verification checklist
- `docs/MAINTENANCE.md` — Payment verification workflow, troubleshooting & rollover guide

## Quick Start

1. Place unmodified `rct-logo.png` and `gpay-qr.png` inside `assets/`.
2. Follow `docs/DEPLOYMENT_GUIDE.md` to create the private Google Sheet and deploy `backend/Code.gs`.
3. Update `APPS_SCRIPT_URL` and `ORGANISER_WHATSAPP_NUMBER` in `js/config.js`.
4. Run `node tests/test_validators.js` to verify validation rules.
5. Publish the frontend folder to GitHub Pages and complete `docs/TESTING_CHECKLIST.md`.
