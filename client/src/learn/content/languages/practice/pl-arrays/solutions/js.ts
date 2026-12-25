import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  hills: prog`
// This part reads road.
const road = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let hills = 0;
for (let i = 1; i < road.length - 1; i++) {
  if (road[i] > road[i - 1] && road[i] > road[i + 1]) {
    hills++;
  }
}
console.log(hills);
`,
  'slot-in': prog`
// This part reads child and line.
const [child, ...line] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let at = 0;
while (at < line.length && line[at] <= child) {
  at++;
}
line.splice(at, 0, child);
console.log(line.join(" "));
`,
  counter: prog`
// This part reads digits.
const digits = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let i = digits.length - 1;
while (i >= 0 && digits[i] === 9) {
  digits[i] = 0;
  i--;
}
if (i >= 0) {
  digits[i]++;
} else {
  digits.unshift(1);
}
console.log(digits.join(" "));
`,
  'fair-cut': prog`
// This part reads pieces.
const pieces = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let total = 0;
for (const piece of pieces) {
  total += piece;
}
let left = 0;
let cut = 0;
for (let i = 0; i < pieces.length && cut === 0; i++) {
  left += pieces[i];
  if (left === total - left) {
    cut = i + 1;
  }
}
console.log(cut > 0 ? cut : "none");
`,
}
export default solutions
