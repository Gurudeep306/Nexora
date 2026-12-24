import type { PackSolutions } from '../../../pack'
import { BT, prog } from '../../../prog'

const solutions: PackSolutions = {
  'digits-back': prog`
// This part reads n.
let n = Number(require("fs").readFileSync(0, "utf8"));

console.log(n % 10);
n = Math.floor(n / 10);
while (n > 0) {
  console.log(n % 10);
  n = Math.floor(n / 10);
}
`,
  rain: prog`
// This part reads rain.
const rain = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let total = 0;
let wet = 0;
for (const mm of rain) {
  total += mm;
  if (mm > 0) {
    wet++;
  }
}
console.log(${BT}${'$'}{total} ${'$'}{wet}${BT});
`,
  over: prog`
// This part reads balls.
const balls = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let runs = 0;
let wickets = 0;
for (const ball of balls) {
  if (ball === -1) {
    wickets++;
  } else {
    runs += ball;
  }
}
console.log(${BT}${'$'}{runs}/${'$'}{wickets}${BT});
`,
  'runner-up': prog`
// This part reads scores.
const scores = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let highest = scores[0];
for (const score of scores) {
  if (score > highest) {
    highest = score;
  }
}
let second = 0;
let found = false;
for (const score of scores) {
  if (score < highest && (!found || score > second)) {
    second = score;
    found = true;
  }
}
if (found) {
  console.log(second);
} else {
  console.log("none");
}
`,
}
export default solutions
