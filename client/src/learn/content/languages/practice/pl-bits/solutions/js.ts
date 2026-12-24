import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'both-free': prog`
// This part reads a and b.
const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(a & b);
`,
  press: prog`
// This part reads lamps.
const lamps = Number(require("fs").readFileSync(0, "utf8"));

console.log(lamps ^ 4);
`,
  boxes: prog`
// This part reads n and k.
const [n, k] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const box = 1 << k;
console.log(Math.floor(n / box), n % box);
`,
  'red-blue': prog`
// This part reads colour.
const colour = Number(require("fs").readFileSync(0, "utf8"));

const red = colour >> 16 & 255;
const green = colour >> 8 & 255;
const blue = colour & 255;
console.log(blue << 16 | green << 8 | red);
`,
}
export default solutions
