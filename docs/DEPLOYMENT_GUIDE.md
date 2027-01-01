# Deployment Guide — RCT Season 5 Registration Portal

This guide takes you from zero to a live, free, production-ready portal using **Google Sheets + Google Apps Script + GitHub Pages**.

---

## Step 1: Create the Private Google Sheet

1. Sign in to the organiser's Google account.
2. Go to **Google Sheets** and create a new blank spreadsheet.
3. Name it: `RCT Season 5 Registrations`.
4. **Do NOT share this spreadsheet publicly.** Keep access restricted to the organiser (and trusted committee co-admins if needed).

---

## Step 2: Deploy the Google Apps Script Backend

1. Inside your new Google Sheet, click **Extensions → Apps Script**.
2. Delete the default `Code.gs` content (`function myFunction() {}`).
3. Copy the entire contents of `backend/Code.gs` from this project and paste it in.
4. Click the **Save** icon (or `Ctrl+S` / `Cmd+S`). Name the project `RCT5 Backend`.
5. **Run the setup function once:**
   - In the toolbar dropdown next to **Debug**, select `setupSheet`.
   - Click **Run**.
   - Approve the Google permissions prompt (*Review Permissions → choose your account → Advanced → Go to RCT5 Backend (unsafe) → Allow*). This is standard for your own private script.
   - Return to your Google Sheet tab and confirm a `Registrations` sheet exists with all 13 gold-on-navy header columns:
     `Timestamp | Registration ID | Player Name | Phone | Wing | Flat | Previous Season Participation | Previous Franchise | Captaincy Interest | Fee | UPI Reference | Payment Status | Registration Status`
6. **Deploy as a Web App:**
   - Click **Deploy → New deployment**.
   - Click the gear icon next to *Select type* → choose **Web app**.
   - Description: `RCT Season 5 API v1`.
   - **Execute as:** `Me (your Google email)`
   - **Who has access:** `Anyone` *(this allows players to submit registrations via the API without sharing your Google Sheet publicly)*.
   - Click **Deploy**.
   - Copy the **Web app URL** (it ends in `/exec`). Keep this URL handy for Step 4.

> **Important:** Whenever you later edit `backend/Code.gs`, you must click **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy** so the live `/exec` URL picks up your changes.

---

## Step 3: Add the Official Logo & GPay QR (Unmodified)

1. Place your exact, unmodified official tournament logo at:
   ```
   assets/rct-logo.png
   ```
2. Place your exact, unmodified official GPay QR code at:
   ```
   assets/gpay-qr.png
   ```
3. Do **not** crop out the white border around the QR code, and do **not** add overlays or filters.
4. If either file uses `.jpg`/`.jpeg` or `.webp`, either convert cleanly to `.png` without altering content, or update the matching `src="assets/..."` paths in `index.html`.

---

## Step 4: Configure `js/config.js`

Open `js/config.js` and replace the two placeholder strings:

```js
APPS_SCRIPT_URL: "https://script.google.com/macros/s/YOUR_ACTUAL_DEPLOYMENT_ID/exec",
ORGANISER_WHATSAPP_NUMBER: "9198XXXXXXXX",
```

- `ORGANISER_WHATSAPP_NUMBER` must be **digits only** with country code `91` (no `+`, spaces, or dashes).
- Double-check there are **no API keys, passwords, or spreadsheet IDs** anywhere in `js/config.js` or any frontend file.

---

## Step 5: Host for Free on GitHub Pages

1. Create a free GitHub account (if you don't have one).
2. Create a new **Public** repository named `rct-season5` (or similar).
3. Upload the entire contents of this portal folder (`index.html`, `css/`, `js/`, `assets/`). Do **not** upload sensitive screenshots or exported player CSVs to a public repo.
   - Keeping `backend/Code.gs` out of the public repo is optional — it contains no secrets or sheet IDs.
4. Go to **Settings → Pages**.
5. Under **Build and deployment → Source**, select **Deploy from a branch**.
6. Choose Branch: `main`, Folder: `/ (root)` → click **Save**.
7. Wait 1–2 minutes. GitHub will show your live HTTPS URL:
   `https://<your-username>.github.io/rct-season5/`

*(Alternative free hosts: Netlify Drop or Cloudflare Pages work identically — just upload the folder containing `index.html`.)*

---

## Step 6: Smoke Test Before Sharing the Link

1. Visit `https://.../exec` in a browser — confirm you see `{"ok":true,"service":"RCT Season 5 Registration API","status":"online"}`.
2. Open your live GitHub Pages URL on a phone.
3. Confirm the official logo and GPay QR load sharply with zero cropping.
4. Scan the GPay QR with a UPI app (you can cancel before paying) to verify the payee name matches the organiser.
5. Submit **one real test registration** (clearly named `Test Player`), verify:
   - Row appears in Google Sheet with `RCT5-0001`, normalized 10-digit phone, `Fee = 650`, `Payment Status = Pending Verification`.
   - Re-submitting the same phone number is **rejected** with "Already Registered".
   - WhatsApp button opens with the pre-filled verification message.
6. Delete the test row from the sheet before opening registrations to players.
