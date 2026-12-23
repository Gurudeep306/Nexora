import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/js'

const slips: PackSlips = {
  apples: {
    replace: prog`
// This part reads apples.
let apples = Number(require("fs").readFileSync(0, "utf8"));

console.log(apples);
apples = 5;
console.log(apples);
`,
    early: prog`
// This part reads apples.
let apples = Number(require("fs").readFileSync(0, "utf8"));

apples = apples + 5;
console.log(apples);
console.log(apples);
`,
    lost: prog`
// This part reads apples.
let apples = Number(require("fs").readFileSync(0, "utf8"));

console.log(apples);
apples + 5;
console.log(apples);
`,
    'one-line': swap(solutions.apples, ['console.log(apples);\napples = ', 'apples = ']),
  },
  rotate: {
    lost: prog`
// This part reads a, b and c.
let [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

a = b;
b = c;
c = a;
console.log(a, b, c);
`,
    right: prog`
// This part reads a, b and c.
let [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

const temp = c;
c = b;
b = a;
a = temp;
console.log(a, b, c);
`,
    ends: swap(solutions.rotate, ['a = b;\nb = c;\n', 'a = c;\n']),
  },
  'half-rupee': {
    half: prog`
// This part reads price.
const price = Number(require("fs").readFileSync(0, "utf8"));

const higher = price / 2;
console.log(higher);
`,
    alone: prog`
// This part reads price.
const price = Number(require("fs").readFileSync(0, "utf8"));

const higher = 0.5;
console.log(higher);
`,
  },
  'bigger-bus': {
    first: prog`
const SEATS = 40;
// This part reads buses.
const buses = Number(require("fs").readFileSync(0, "utf8"));

console.log(50);
console.log(SEATS * 2);
console.log(SEATS * buses);
`,
    last: prog`
const SEATS = 40;
// This part reads buses.
const buses = Number(require("fs").readFileSync(0, "utf8"));

console.log(SEATS);
console.log(SEATS * 2);
console.log(50 * buses);
`,
  },
  room: {
    length: prog`
// This part reads length and width.
const [length, width] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(length * width);
console.log(2 * length + width);
`,
    two: prog`
// This part reads length and width.
const [length, width] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(length * width);
console.log(length + width);
`,
  },
}
export default slips
