import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  get: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");
const data = JSON.parse(lines[0]);

function get(o, path) {
  let now = o;
  for (const step of path.split(".")) {
    now = now?.[step];
  }
  return now ?? "-";
}

for (const path of lines.slice(1)) {
  console.log(get(data, path));
}
`,
  alike: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

function alike(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object") return false;
  if (a === null || b === null) return false;
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((k) => alike(a[k], b[k]));
}

for (const line of lines) {
  const [a, b] = JSON.parse(line);
  console.log(alike(a, b) ? "same" : "different");
}
`,
  timer: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const timer = {
  seconds: 0,
  get text() {
    const m = Math.floor(this.seconds / 60);
    const s = this.seconds % 60;
    return m + ":" + String(s).padStart(2, "0");
  },
  set text(value) {
    const [m, s] = value.split(":").map(Number);
    this.seconds = m * 60 + s;
  },
};

for (const line of lines) {
  const [what, value] = line.split(" ");
  if (what === "=") timer.text = value;
  else timer.seconds += Number(value);
  console.log(timer.text);
}
`,
  cheap: prog`
const fs = require("fs");
const [first, second] = fs.readFileSync(0, "utf8").trim().split("\n");
const prices = JSON.parse(first);
const money = Number(second);

const pairs = Object.entries(prices).filter(([, p]) => p <= money);
console.log(JSON.stringify(Object.fromEntries(pairs)));
const [cheapest] = pairs.toSorted((a, b) => a[1] - b[1]);
console.log(cheapest[0]);
`,
}
export default solutions
