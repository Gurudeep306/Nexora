import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
// This part reads apples.
let apples = Number(require("fs").readFileSync(0, "utf8"));

console.log(apples);
apples = apples + 5;
console.log(apples);
`,
  rotate: prog`
// This part reads a, b and c.
let [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

const temp = a;
a = b;
b = c;
c = temp;
console.log(a, b, c);
`,
  'half-rupee': prog`
// This part reads price.
const price = Number(require("fs").readFileSync(0, "utf8"));

const higher = price + 0.5;
console.log(higher);
`,
  'bigger-bus': prog`
const SEATS = 50;
// This part reads buses.
const buses = Number(require("fs").readFileSync(0, "utf8"));

console.log(SEATS);
console.log(SEATS * 2);
console.log(SEATS * buses);
`,
  room: prog`
// This part reads length and width.
const [length, width] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(length * width);
console.log(2 * (length + width));
`,
}
export default solutions
