// Member settings the redesigned "You" pages read (docs/redesign/04 §4.0, D26).
// Stored like every personal setting (the settings table, strings), with
// these defaults when a member has never chosen:
//   showPoints  "1"  the one quiet "1,240 points · level 6 of 11" line on your own Profile
//   showStreak  "0"  an optional streak number; off by default (activity calendar instead)
const MEMBER_SETTING_DEFAULTS = Object.freeze({ showPoints: "1", showStreak: "0" });

const ON = new Set(["1", "true", "on", "yes"]);

/** A yes/no setting stored as "1" or "0", whatever the client sent. */
function normalizeMemberSetting(key, value) {
  if (!Object.hasOwn(MEMBER_SETTING_DEFAULTS, key)) return value;
  return ON.has(String(value).trim().toLowerCase()) ? "1" : "0";
}

/** The defaults under a member's saved settings (saved values win). */
function withMemberDefaults(settings) {
  return { ...MEMBER_SETTING_DEFAULTS, ...(settings || {}) };
}

module.exports = { MEMBER_SETTING_DEFAULTS, normalizeMemberSetting, withMemberDefaults };
