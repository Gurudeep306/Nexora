import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  knob: prog`
function clamp(x, low, high) {
  if (x < low) {
    return low;
  }
  if (x > high) {
    return high;
  }
  return x;
}

// This part reads x, low and high.
const [x, low, high] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(clamp(x, low, high));
`,
  milestones: prog`
function distance(x, y) {
  if (x > y) {
    return x - y;
  }
  return y - x;
}

// This part reads a, b and c.
const [a, b, c] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(distance(a, b) + distance(b, c));
`,
  primes: prog`
function isPrime(k) {
  if (k < 2) {
    return false;
  }
  for (let d = 2; d < k; d++) {
    if (k % d === 0) {
      return false;
    }
  }
  return true;
}

// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

let count = 0;
for (let k = 1; k <= n; k++) {
  if (isPrime(k)) {
    count++;
  }
}
console.log(count);
`,
  'day-number': prog`
function isLeap(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysIn(month, year) {
  if (month === 2) {
    if (isLeap(year)) {
      return 29;
    }
    return 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30;
  }
  return 31;
}

// This part reads day, month and year.
const [day, month, year] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let total = day;
for (let m = 1; m < month; m++) {
  total += daysIn(m, year);
}
console.log(total);
`,
}
export default solutions
