import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    'last-empty': {
      starter: prog`
// This part reads customers.
const customers = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: 'The library can search from the end: `customers.lastIndexOf(0) + 1` is the whole answer.',
    },
    cinema: {
      starter: prog`
let inside = 0;

function enter() {
  // your code here
}

function leave() {
  // your code here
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
      idiom: 'In a module, `inside` stays private to the file unless you export it.',
    },
    'best-week': {
      starter: prog`
// This part reads weeks and km.
const [weeks, ...km] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`const` and `let` end with their block, so a new `sum` is made for every week.',
    },
    bell: {
      starter: prog`
function ring(now) {
  return now >= 0;   // your code here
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
      idiom: 'A closure would keep `last` to itself. You meet it at the end of this stage.',
    },
  },
}
export default pack
