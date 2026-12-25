import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  add: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let total = 0;

function add(n) {
  total += n;
}

for (const n of numbers) add(n);
console.log(total);
`,
  best: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let best = 0;
for (const n of numbers) {
  if (n > best) best = n;
}
console.log(best);
`,
  highest: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let top = 0;

function highest(n) {
  if (n > top) top = n;
  return top;
}

for (const n of numbers) console.log(highest(n));
`,
  marks: prog`
const fs = require("fs");
const [pupils, ...marks] = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (let p = 0; p < pupils; p++) {
  let sum = 0;
  for (let k = 0; k < 3; k++) {
    const mark = marks[p * 3 + k];
    sum += mark;
  }
  console.log(sum);
}
`,
  limit: prog`
const limit = 50;

function above(speed, allowed) {
  return Math.max(speed - allowed, 0);
}

const [speed, school] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (school === 1) {
  const limit = 30;
  console.log(above(speed, limit));
} else {
  console.log(above(speed, limit));
}
console.log(limit);
`,
}
export default solutions
