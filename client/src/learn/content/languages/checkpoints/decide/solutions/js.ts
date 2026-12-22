import type { PackSolutions } from '../../../pack'
import { BT, prog } from '../../../prog'
import { swap } from '../../../swap'

const again = prog`
const numbers = require("fs").readFileSync(0, "utf8").trim().split("\n").map(Number);
const secret = numbers[0];

let used = 0;
let found = false;
while (!found) {
  used++;
  const guess = numbers[used];
  if (guess > secret) {
    console.log(${BT}${'$'}{guess}: too high${BT});
  } else if (guess < secret) {
    console.log(${BT}${'$'}{guess}: too low${BT});
  } else {
    console.log(${BT}${'$'}{guess}: correct${BT});
    found = true;
  }
}
`
const seven = swap(again, ['while (!found)', 'while (!found && used < 7)']) + prog`

if (found) {
  console.log(${BT}You got it in ${'$'}{used} ${'$'}{used === 1 ? "try" : "tries"}!${BT});
} else {
  console.log(${BT}Out of tries. It was ${'$'}{secret}.${BT});
}
`

const solutions: PackSolutions = {
  answer: prog`
const numbers = require("fs").readFileSync(0, "utf8").trim().split("\n").map(Number);
const secret = numbers[0];
const guess = numbers[1];
if (guess > secret) {
  console.log(${BT}${'$'}{guess}: too high${BT});
} else if (guess < secret) {
  console.log(${BT}${'$'}{guess}: too low${BT});
} else {
  console.log(${BT}${'$'}{guess}: correct${BT});
}
`,
  again,
  seven,
  close: swap(seven, ['numbers[used];\n', 'numbers[used];\n  const away = Math.abs(guess - secret);\n  const bar = "*".repeat(Math.min(away, 20));\n'], ['too high', 'too high ${bar}'], ['too low', 'too low ${bar}']),
  parking: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const hours = lines[1].split(" ").map(Number);
let total = 0;
for (const h of hours) {
  let price = 30;
  if (h > 2) price += (h - 2) * 10;
  if (price > 100) price = 100;
  total += price;
}
console.log(total);
`,
  board: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let row = 0; row < n; row++) {
  let line = "";
  for (let col = 0; col < n; col++) {
    if ((row + col) % 2 === 0) line += "#";
    else line += ".";
  }
  console.log(line);
}
`,
}
export default solutions
