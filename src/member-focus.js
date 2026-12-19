// What a member is here for (docs/redesign/03-learn.md §B2), chosen in Welcome
// and stored as the `focus` setting; GATE members also give `gate_year`.
// The same list as client/src/pages/welcome/welcomeData.ts. Old values from the
// first Welcome page are mapped onto the new ones.
const FOCUS_VALUES = Object.freeze(["gate-cse", "gate-da", "dsa", "cs", "teach"]);
const LEGACY = Object.freeze({ gate: "gate-cse", cp: "dsa", explore: "cs" });

/** The stored focus for a posted value, "" to clear it, or null when it is not one. */
function focusValue(v) {
  const s = String(v ?? "").trim().toLowerCase();
  if (s === "") return "";
  if (FOCUS_VALUES.includes(s)) return s;
  return Object.hasOwn(LEGACY, s) ? LEGACY[s] : null;
}

/** A GATE year from this year to five years ahead, "" to clear it, or null. */
function gateYearValue(v, now = new Date()) {
  const s = String(v ?? "").trim();
  if (s === "") return "";
  if (!/^\d{4}$/.test(s)) return null;
  const y = Number(s);
  const cur = now.getFullYear();
  return y >= cur && y <= cur + 5 ? s : null;
}

module.exports = { FOCUS_VALUES, focusValue, gateYearValue };
