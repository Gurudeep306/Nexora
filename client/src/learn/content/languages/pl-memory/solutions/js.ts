import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  digits: prog`
function digitSum(n) {
  let total = 0;
  while (n > 0) {
    total += n % 10;
    n = Math.floor(n / 10);
  }
  return total;
}

const [, line] = require("fs").readFileSync(0, "utf8").split("\n");
for (const word of line.split(" ")) console.log(digitSum(Number(word)));
`,
  remember: prog`
const held = [];

function remember(number) {
  const page = new Array(1000).fill(number);
  held.push(page);
  if (held.length > 3) held.shift();
}

const [, line] = require("fs").readFileSync(0, "utf8").split("\n");
for (const word of line.split(" ")) remember(Number(word));
console.log(held.map((page) => page[0]).join(" "));
`,
  countdown: prog`
function countdown(n) {
  const xs = new Array(n).fill(0);
  for (let i = 0; i < n; i++) xs[i] = n - i;
  return xs;
}

const n = Number(require("fs").readFileSync(0, "utf8"));
console.log(countdown(n).join(" "));
`,
  raised: prog`
function raised(marks) {
  const fresh = [];
  for (const m of marks) fresh.push(m + 10);
  return fresh;
}

const lines = require("fs").readFileSync(0, "utf8").split("\n");
const marks = lines[1].split(" ").map(Number);
const fresh = raised(marks);
console.log(marks.join(" "));
console.log(fresh.join(" "));
`,
  fits: prog`
const [stack, frame, calls] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
const fit = Math.floor(stack / frame);
console.log(fit);
console.log(calls <= fit ? "fits" : "too deep");
`,
}
export default solutions
