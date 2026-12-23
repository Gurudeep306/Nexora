import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  sum: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");

function toNumber(text) {
  const n = Number(text);
  if (Number.isNaN(n)) throw new Error("not a number");
  return n;
}

let total = 0;
let bad = 0;
for (const word of line.split(" ")) {
  try {
    total += toNumber(word);
  } catch {
    bad++;
  }
}
console.log(total, bad);
`,
  order: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");
const MENU = new Map([["tea", 20], ["milk", 30]]);

function price(item) {
  if (!MENU.has(item)) throw new Error("not on the menu");
  return MENU.get(item);
}

function total(items) {
  let result = 0;
  for (const item of items) result += price(item);
  return result;
}

const items = line.split(" ");
try {
  console.log(total(items));
} catch {
  console.log("no bill");
}
`,
  withdraw: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");
let balance = 100;

function take(n) {
  if (n <= 0 || n > balance) throw new Error("refused");
  balance -= n;
  return balance;
}

for (const n of line.split(" ").map(Number)) {
  try {
    console.log(take(n));
  } catch (e) {
    console.log(e.message);
  }
}
`,
  average: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");
const words = line.split(" ");

let total = 0;
let count = 0;
let skipped = 0;
for (const word of words) {
  const n = Number(word);
  if (Number.isNaN(n)) {
    skipped++;
  } else {
    total += n;
    count++;
  }
}
if (count === 0) console.log("no marks");
else console.log(Math.floor(total / count), skipped);
`,
}
export default solutions
