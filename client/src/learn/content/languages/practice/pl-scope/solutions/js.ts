import type { PackSolutions } from '../../../pack'
import { BT, prog } from '../../../prog'

const solutions: PackSolutions = {
  'last-empty': prog`
// This part reads customers.
const customers = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let hour = 0;
let last = 0;
for (const count of customers) {
  hour++;
  if (count === 0) {
    last = hour;
  }
}
console.log(last);
`,
  cinema: prog`
let inside = 0;

function enter() {
  inside++;
}

function leave() {
  inside--;
}

// This part reads moves.
const moves = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (const move of moves) {
  if (move === 1) {
    enter();
  } else {
    leave();
  }
}
console.log(inside);
`,
  'best-week': prog`
// This part reads weeks and km.
const [weeks, ...km] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let best = 0;
let most = -1;
for (let week = 0; week < weeks; week++) {
  let sum = 0;
  for (let day = 0; day < 4; day++) {
    sum += km[week * 4 + day];
  }
  if (sum > most) {
    most = sum;
    best = week + 1;
  }
}
console.log(${BT}${'$'}{best} ${'$'}{most}${BT});
`,
  bell: prog`
let last = -5;

function ring(now) {
  if (now - last < 5) {
    return false;
  }
  last = now;
  return true;
}

// This part reads presses.
const presses = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let rings = 0;
for (const now of presses) {
  if (ring(now)) {
    rings++;
  }
}
console.log(rings);
`,
}
export default solutions
