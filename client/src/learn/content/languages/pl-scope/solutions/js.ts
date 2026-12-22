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
}
export default solutions
