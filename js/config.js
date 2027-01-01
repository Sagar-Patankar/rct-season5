/**
 * Public (non-secret) configuration for RCT Season 5 Registration Portal.
 * NEVER place API keys, spreadsheet IDs, passwords, or private tokens here.
 */
window.RCT_CONFIG = Object.freeze({
  TOURNAMENT_NAME: "Royal Championship Trophy Season 5",
  SHORT_NAME: "RCT Season 5",
  REGISTRATION_FEE: 650,

  // Official UPI payment details (for display, copy button, and mobile UPI intent link)
  UPI_ID: "sagar.patankar@kotakbank",
  PAYEE_NAME: "Sagar Rajesh Patankar",

  // Replace with your deployed Google Apps Script Web App URL (ends with /exec)
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycby01AX_QK0kvAYV6eA802nOUiiOk4c61LT4u60pB4bVfhxv9AFVV8jBBkQA42sW2_ATDA/exec",

  // Organiser WhatsApp number in international format, digits only (India: 91 + 10 digits)
  ORGANISER_WHATSAPP_NUMBER: "919152411360",
  ORGANISER_WHATSAPP_DISPLAY: "+91 91524 11360",

  // Request timeout & automatic retry settings for slow mobile networks
  REQUEST_TIMEOUT_MS: 20000,
  MAX_RETRIES: 1,

  WINGS: Object.freeze([
    "1A", "1B", "1C",
    "2A", "2B", "2C", "2D", "2E",
    "3A", "3B", "3C"
  ]),

  SEASON_4_FRANCHISES: Object.freeze([
    "Team RRR led by Guru G (Season 4 winners)",
    "Team Baazigar led by Aakash S (runners-up)",
    "Team Swarajya Titans led by Sharad P (second runners-up)",
    "Team Legends led by Jedesh KP",
    "Team Shiledars led by Pankaj More",
    "Team Royal Park Patricians led by Pratik Y"
  ])
});
