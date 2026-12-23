import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  thrice: {
    dropped: prog`
function grow(n) {
  return n + 10;
}

let x = Number(require("fs").readFileSync(0, "utf8"));
grow(x);
grow(x);
grow(x);
console.log(x);
`,
    once: prog`
function grow(n) {
  return n + 10;
}

let x = Number(require("fs").readFileSync(0, "utf8"));
x = grow(x);
grow(x);
grow(x);
console.log(x);
`,
  },
  swap: {
    'second-twice': prog`
function swapped(p, q) {
  p = q;
  q = p;
  return [p, q];
}

let [a, b] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
[a, b] = swapped(a, b);
console.log(a, b);
`,
    'first-twice': prog`
function swapped(p, q) {
  q = p;
  p = q;
  return [p, q];
}

let [a, b] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
[a, b] = swapped(a, b);
console.log(a, b);
`,
  },
  raise: {
    copies: prog`
function raiseAll(xs, k) {
  for (let x of xs) x += k;
}

const [first, second] = require("fs").readFileSync(0, "utf8").split("\n");
const xs = second.trim().split(" ").map(Number);
raiseAll(xs, Number(first));
console.log(...xs);
`,
    sets: prog`
function raiseAll(xs, k) {
  for (let i = 0; i < xs.length; i++) xs[i] = k;
}

const [first, second] = require("fs").readFileSync(0, "utf8").split("\n");
const xs = second.trim().split(" ").map(Number);
raiseAll(xs, Number(first));
console.log(...xs);
`,
  },
  middle: {
    sorted: prog`
function middle(xs) {
  xs.sort((a, b) => a - b);
  return xs[(xs.length - 1) / 2];
}

const xs = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(middle(xs));
console.log(...xs);
`,
    unsorted: prog`
function middle(xs) {
  const own = [...xs];
  return own[(own.length - 1) / 2];
}

const xs = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(middle(xs));
console.log(...xs);
`,
  },
  cheer: {
    same: prog`
function shout(s) {
  return s + "!";
}

let [word, n] = require("fs").readFileSync(0, "utf8").trim().split(" ");
for (let i = 0; i < Number(n); i++) shout(word);
console.log(word);
`,
    one: prog`
function shout(s) {
  return s + "!";
}

let [word, n] = require("fs").readFileSync(0, "utf8").trim().split(" ");
word = shout(word);
console.log(word);
`,
  },
}
export default slips
