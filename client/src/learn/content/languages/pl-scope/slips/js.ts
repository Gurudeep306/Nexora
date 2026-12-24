import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/js'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  marks: {
    keeps: prog`
const fs = require("fs");
const [pupils, ...marks] = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let sum = 0;
for (let p = 0; p < pupils; p++) {
  for (let k = 0; k < 3; k++) {
    const mark = marks[p * 3 + k];
    sum += mark;
  }
  console.log(sum);
}
`,
    last: prog`
const fs = require("fs");
const [pupils, ...marks] = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (let p = 0; p < pupils; p++) {
  let sum = 0;
  for (let k = 0; k < 3; k++) {
    const mark = marks[p * 3 + k];
    sum = mark;
  }
  console.log(sum);
}
`,
    grand: swap(solutions.marks, ['for (let p = 0', 'let sum = 0;\nfor (let p = 0'], ['  let sum = 0;\n', ''], ['  console.log(sum);\n}\n', '}\nconsole.log(sum);\n']),
    'each-mark': swap(solutions.marks, ['    sum += mark;\n  }\n  console.log(sum);\n', '    sum += mark;\n    console.log(sum);\n  }\n']),
  },
  add: {
    last: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let total = 0;

function add(n) {
  // make the shared total grow by n
  total = n;
}

for (const n of numbers) add(n);
console.log(total);
`,
    counts: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let total = 0;

function add(n) {
  total += 1;
}

for (const n of numbers) add(n);
console.log(total);
`,
    own: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let total = 0;

function add(n) {
  let total = 0;
  total += n;
}

for (const n of numbers) add(n);
console.log(total);
`,
  },
  best: {
    zero: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let best = 0;
for (const n of numbers) {
  let best = 0;
  if (n > best) best = n;
}
console.log(best);
`,
    last: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let best = 0;
for (const n of numbers) {
  best = n;
}
console.log(best);
`,
    'each-time': swap(solutions.best, ['best = n;\n', 'best = n;\n  console.log(best);\n'], ['}\nconsole.log(best);', '}']),
  },
  highest: {
    own: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

function highest(n) {
  // hand back the largest n of all calls so far
  return n;
}

for (const n of numbers) console.log(highest(n));
`,
    late: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let top = 0;

function highest(n) {
  const before = top;
  if (n > top) top = n;
  return before;
}

for (const n of numbers) console.log(highest(n));
`,
    stuck: swap(solutions.highest, ['n > top', 'n < top']),
    adds: swap(solutions.highest, ['if (n > top) top = n;', 'top += n;']),
  },
  limit: {
    fifty: prog`
const limit = 50;

function above(speed, allowed) {
  return Math.max(speed - allowed, 0);
}

const [speed, school] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (school === 1) {
  // in this room the limit is 30
  console.log(above(speed, limit));
} else {
  console.log(above(speed, limit));
}
console.log(limit);
`,
    everywhere: prog`
const limit = 30;

function above(speed, allowed) {
  return Math.max(speed - allowed, 0);
}

const [speed, school] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (school === 1) {
  console.log(above(speed, limit));
} else {
  console.log(above(speed, limit));
}
console.log(limit);
`,
  },
}
export default slips
