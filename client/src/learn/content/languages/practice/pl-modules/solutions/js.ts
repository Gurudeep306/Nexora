import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  lock: prog`
// ---- the module ----
const code = 4711;
let tries = 0;    // wrong ones in a row

function attempt(number) {
  if (tries === 3) {
    return "locked";
  }
  if (number === code) {
    tries = 0;
    return "open";
  }
  tries++;
  return "wrong";
}

// ---- main ----
for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  console.log(attempt(Number(word)));
}
`,
  clash: prog`
const owner = new Map();    // name -> the module that had it first
const clash = new Set();

// This part reads one word after the other, and cuts it at the dot.
for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  const [module, name] = word.split(".");
  if (!owner.has(name)) {
    owner.set(name, module);
  } else if (owner.get(name) !== module) {
    clash.add(name);
  }
}

for (const name of owner.keys()) {
  if (clash.has(name)) console.log(name);
}
if (clash.size === 0) console.log("no clash");
`,
  newer: prog`
// below 0 if a is older, above 0 if a is newer, 0 if they are the same
function compare(a, b) {
  const x = a.split(".").map(Number);
  const y = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if (x[i] !== y[i]) {
      return x[i] - y[i];
    }
  }
  return 0;
}

const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(" ");
const result = compare(a, b);
console.log(result === 0 ? "same" : result > 0 ? a : b);
`,
  'load-order': prog`
const needs = new Map();
const loaded = new Set();

function load(name) {
  if (loaded.has(name)) {
    return;
  }
  for (const other of needs.get(name) ?? []) {
    load(other);
  }
  console.log(name);
  loaded.add(name);
}

// This part reads the lines.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
for (const line of lines) {
  const [name, ...others] = line.split(" ");
  needs.set(name, others);
}
load(lines[0].split(" ")[0]);
`,
}
export default solutions
