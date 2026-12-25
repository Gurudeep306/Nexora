import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'catch-them': prog`
function price(version, age) {
  if (version === 2) return age <= 12 || age >= 60 ? 10 : 20;
  if (version === 3) return age < 12 || age > 60 ? 10 : 20;
  if (version === 4) return age < 11 || age >= 60 ? 10 : 20;
  if (version === 5) return age < 12 || age >= 59 ? 10 : 20;
  return age < 12 || age >= 60 ? 10 : 20;
}

const version = Number(require("fs").readFileSync(0, "utf8"));

// each test: an age, and the price it should be
const tests = [
  [5, 10], [30, 20], [75, 10],
  [11, 10], [12, 20], [59, 20], [60, 10],
];

let caught = false;
for (const [age, want] of tests) {
  if (price(version, age) !== want) caught = true;
}
console.log(caught ? "caught" : "all tests pass");
`,
  close: prog`
const numbers = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
for (let i = 0; i < numbers.length; i += 2) {
  const want = numbers[i];
  const got = numbers[i + 1];
  let apart = want - got;
  if (apart < 0) {
    apart = -apart;
  }
  console.log(apart < 0.01 ? "ok" : "FAIL");
}
`,
  'should-fail': prog`
function share(sweets, children) {
  if (children === 0) throw new Error("no children");
  return Math.floor(sweets / children);
}

const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
for (const line of lines) {
  const [a, b, want] = line.split(" ");
  const sweets = Number(a);
  const children = Number(b);
  let passed;
  try {
    const each = share(sweets, children);
    passed = want === String(each);
  } catch {
    passed = want === "error";
  }
  console.log(passed ? "ok" : "FAIL");
}
`,
  culprit: prog`
const [n, secret] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
let asked = 0;

// This part plays the test. The culprit is secret: use only works().
function works(i) {
  asked++;
  return i < secret;
}

let from = 1;
let to = n;
while (from < to) {
  const middle = Math.floor((from + to) / 2);
  if (works(middle)) {
    from = middle + 1;
  } else {
    to = middle;
  }
}
const culprit = from;

console.log(asked > 10 ? "too many tests" : culprit);
`,
}
export default solutions
