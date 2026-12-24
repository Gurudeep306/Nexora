import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    lock: {
      starter: prog`
// ---- the module ----
const code = 4711;
let tries = 0;    // wrong ones in a row

function attempt(number) {
  tries++;
  return number === code ? "open" : "wrong";    // your code here
}

// ---- main ----
for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  console.log(attempt(Number(word)));
}
`,
      idiom: 'In a file of its own, only `attempt` gets an `export`. Then nobody outside can read the code.',
    },
    clash: {
      starter: prog`
const owner = new Map();    // name -> the module that had it first
const clash = new Set();

// This part reads one word after the other, and cuts it at the dot.
for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  const [module, name] = word.split(".");
  // your code here
  owner.set(name, module);
}

for (const name of owner.keys()) {
  if (clash.has(name)) console.log(name);
}
if (clash.size === 0) console.log("no clash");
`,
      idiom: 'When you import two equal names, give one a new one: `import { add as addPrice } from "./prices.js"`.',
    },
    newer: {
      starter: prog`
// below 0 if a is older, above 0 if a is newer, 0 if they are the same
function compare(a, b) {
  return a[0] - b[0];    // your code here
}

const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(" ");
const result = compare(a, b);
console.log(result === 0 ? "same" : result > 0 ? a : b);
`,
      idiom: 'The three numbers have names: major, minor, patch. A new major version may break your program.',
    },
    'load-order': {
      starter: prog`
const needs = new Map();
const loaded = new Set();

function load(name) {
  console.log(name, "needs", needs.get(name));    // your code here
}

// This part reads the lines.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
for (const line of lines) {
  const [name, ...others] = line.split(" ");
  needs.set(name, others);
}
load(lines[0].split(" ")[0]);
`,
      idiom: '`import` works in this order too: a file runs only after all the files it imports, and only once.',
    },
  },
}
export default pack
