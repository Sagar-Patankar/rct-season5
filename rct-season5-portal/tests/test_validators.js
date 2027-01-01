/**
 * Automated Unit Tests for RCT Season 5 Validators & Security Helpers
 * Run with: node tests/test_validators.js
 */
"use strict";

const assert = require("assert");
const V = require("../js/validators.js");

const WINGS = ["1A","1B","1C","2A","2B","2C","2D","2E","3A","3B","3C"];
const FRANCHISES = [
  "Team RRR led by Guru G (Season 4 winners)",
  "Team Baazigar led by Aakash S (runners-up)",
  "Team Swarajya Titans led by Sharad P (second runners-up)",
  "Team Legends led by Jedesh KP",
  "Team Shiledars led by Pankaj More",
  "Team Royal Park Patricians led by Pratik Y"
];

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log("PASS:", name);
}

// Phone normalization
test("accepts plain 10-digit Indian mobile", () => {
  assert.strictEqual(V.normalizeIndianPhone("9876543210"), "9876543210");
});
test("strips +91, spaces, and dashes", () => {
  assert.strictEqual(V.normalizeIndianPhone("+91 98765-43210"), "9876543210");
});
test("strips leading 0", () => {
  assert.strictEqual(V.normalizeIndianPhone("09876543210"), "9876543210");
});
test("strips leading 91", () => {
  assert.strictEqual(V.normalizeIndianPhone("919876543210"), "9876543210");
});
test("rejects number starting with 5", () => {
  assert.strictEqual(V.normalizeIndianPhone("5876543210"), "");
});
test("rejects short number", () => {
  assert.strictEqual(V.normalizeIndianPhone("98765"), "");
});

// Name validation
test("accepts valid player name with dot and apostrophe", () => {
  const res = V.validateFullName("  R. D'Souza  ");
  assert.strictEqual(res.valid, true);
  assert.strictEqual(res.value, "R. D'Souza");
});
test("rejects formula payload in name", () => {
  assert.strictEqual(V.validateFullName("=cmd|' /C calc'!A0").valid, false);
});
test("rejects single-letter name", () => {
  assert.strictEqual(V.validateFullName("A").valid, false);
});

// Wing & Flat
test("accepts valid wing 2E", () => {
  assert.strictEqual(V.validateWing("2e", WINGS).value, "2E");
});
test("rejects invalid wing 4A", () => {
  assert.strictEqual(V.validateWing("4A", WINGS).valid, false);
});
test("accepts valid flat number G-02", () => {
  assert.strictEqual(V.validateFlat("g-02").value, "G-02");
});
test("rejects formula payload in flat", () => {
  assert.strictEqual(V.validateFlat("=1+1").valid, false);
});

// Season 4 & Franchise
test("requires franchise when prevSeason is Yes", () => {
  assert.strictEqual(V.validateFranchise("", "Yes", FRANCHISES).valid, false);
});
test("accepts listed franchise when prevSeason is Yes", () => {
  assert.strictEqual(
    V.validateFranchise(FRANCHISES[0], "Yes", FRANCHISES).valid,
    true
  );
});
test("sets N/A when prevSeason is No", () => {
  assert.strictEqual(V.validateFranchise("", "No", FRANCHISES).value, "N/A");
});

// UPI Reference
test("accepts 12-digit UTR", () => {
  assert.strictEqual(V.validateUpiRef("432156789012").valid, true);
});
test("rejects short UTR", () => {
  assert.strictEqual(V.validateUpiRef("1234").valid, false);
});
test("rejects script/formula chars in UTR", () => {
  assert.strictEqual(V.validateUpiRef("=SUM(A1:A5)").valid, false);
});

// Formula injection neutralizer
test("neutralizes leading formula triggers", () => {
  assert.strictEqual(V.neutralizeFormula("=HYPERLINK(\"x\")"), "'=HYPERLINK(\"x\")");
  assert.strictEqual(V.neutralizeFormula("+919876543210"), "'+919876543210");
  assert.strictEqual(V.neutralizeFormula("-100"), "'-100");
  assert.strictEqual(V.neutralizeFormula("@foo"), "'@foo");
  assert.strictEqual(V.neutralizeFormula("Rajesh"), "Rajesh");
});

console.log("\nAll " + passed + " tests passed.");
