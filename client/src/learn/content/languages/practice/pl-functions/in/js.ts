import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    knob: {
      starter: prog`
function clamp(x, low, high) {
  return x;   // not always
}

// This part reads x, low and high.
const [x, low, high] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(clamp(x, low, high));
`,
      idiom: 'Often written `Math.max(low, Math.min(x, high))`. Read it from the inside out.',
    },
    milestones: {
      starter: prog`
function distance(x, y) {
  return 0;   // your code here
}

// This part reads a, b and c.
const [a, b, c] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(distance(a, b));
`,
      idiom: '`Math.abs(a - b)` does the same.',
    },
    primes: {
      starter: prog`
function isPrime(k) {
  return true;   // your code here
}

// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

// your code here
console.log(n);
`,
      idiom: 'It is enough to try while `d * d <= k`. For a million that is 1,000 steps, not a million.',
    },
    'day-number': {
      starter: prog`
function daysIn(month, year) {
  return 30;   // your code here
}

// This part reads day, month and year.
const [day, month, year] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
console.log(day + daysIn(month, year));
`,
      idiom: 'Small functions can be tried one by one. That makes the hard part easy to check.',
    },
  },
}
export default pack
