// The NexoraGuru avatar set (server copy). Users store "set:<id>" in
// users.avatar; anything else (old "gen:<style>:<n>" values, legacy preset
// keys such as "coder", emoji, empty) maps to a deterministic default picked
// from the username (a Studio picture). Must match client/src/lib/avatar.ts — the order of IDS
// and the hash decide everyone's default. tests/avatar-set.test.js checks.

// Studio first (2026-12-20): the one group the picker offers and the pool defaults come from.
const STUDIO_IDS = [
  "aanya", "advik", "bhumi", "chirag", "esha", "darsh", "inaya", "faiz", "gargi", "hiren", "kashvi", "jatin", "mahi", "lakshya", "yamini", "naveen", "oviya", "parth", "rhea", "samar", "alina", "ujjwal", "trisha", "wasim", "vani", "zubin", "bina", "aryan", "ekta", "devansh", "latika", "kunal",
];
// The earlier groups, hidden from the picker and kept so saved choices still work.
const SKETCH_IDS = [
  "aarav", "aditi", "akash", "alia", "amara", "anika", "arnav", "avni", "bhavya", "chetan", "dhruv", "diya", "eshan", "gauri", "gita", "hari",
];
const WARM_IDS = [
  "indira", "isha", "jai", "jiya", "kavya", "keshav", "kiran", "laila", "madhav", "manav", "maya", "mohan", "naina", "neel", "nisha", "ojas",
];
const LINE_IDS = [
  "pari", "pooja", "pranav", "rahul", "rani", "reva", "rishi", "riya", "rudra", "saanvi", "sahil", "sara", "shaan", "shreya", "siddh", "sita",
];
const POP_IDS = [
  "suhana", "tanvi", "tanya", "uday", "uma", "varun", "veda", "vivaan", "yash", "zoya", "abhay", "bela", "charu", "daksh", "ela", "farah",
];
const ABSTRACT_IDS = [
  "orbit", "prism", "delta", "sigma", "vector", "pixel", "quark", "helix",
];
// The earlier set, kept so saved choices still work.
const PORTRAIT_IDS = [
  "asha", "vikram", "meera", "rohan", "fatima", "kabir", "priya", "harpreet",
  "tara", "nikhil", "ishita", "yusuf", "ananya", "sameer", "divya", "raghav",
];
const CLAY_IDS = [
  "mira", "kai", "noor", "arjun", "zara", "leo", "sana", "dev",
  "ivy", "omar", "hana", "ravi", "ama", "theo", "lina", "jay",
];
const NEW_IDS = [...STUDIO_IDS, ...SKETCH_IDS, ...WARM_IDS, ...LINE_IDS, ...POP_IDS, ...ABSTRACT_IDS];
const AVATAR_SET_IDS = [...NEW_IDS, ...PORTRAIT_IDS, ...CLAY_IDS];
const IDS = new Set(AVATAR_SET_IDS);

// FNV-1a over the lower-cased username.
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function defaultAvatar(username) {
  const s = String(username ?? "").toLowerCase();
  return `set:${STUDIO_IDS[hash(s) % STUDIO_IDS.length]}`;
}

function isSetAvatar(value) {
  const m = /^set:([a-z]+)$/.exec(String(value ?? ""));
  return !!m && IDS.has(m[1]);
}

// The value a user should have stored: their own choice when it is a set id,
// otherwise their username's default.
function normalizeAvatar(value, username) {
  return isSetAvatar(value) ? value : defaultAvatar(username);
}

module.exports = { AVATAR_SET_IDS, NEW_IDS, STUDIO_IDS, SKETCH_IDS, WARM_IDS, LINE_IDS, POP_IDS, ABSTRACT_IDS, PORTRAIT_IDS, CLAY_IDS, defaultAvatar, isSetAvatar, normalizeAvatar };
