import type { PackSolutions } from '../../../pack'
import { BT, prog } from '../../../prog'

const solutions: PackSolutions = {
  bus: prog`
// This part reads people, off and on.
let [people, off, on] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

people = people - off;
console.log(people);
people = people + on;
console.log(people);
`,
  delivery: prog`
// This part reads price.
const price = Number(require("fs").readFileSync(0, "utf8"));

const DELIVERY = 40;
const one = price + DELIVERY;
console.log(one);
console.log(one + one);
`,
  six: prog`
// This part reads runs and wickets.
let [runs, wickets] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(${BT}Before:\t${'$'}{runs}/${'$'}{wickets}${BT});
runs = runs + 6;
console.log(${BT}After:\t${'$'}{runs}/${'$'}{wickets}${BT});
`,
  'last-two': prog`
// This part reads a and b.
let [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let sum = a + b;
console.log(sum);
a = b;
b = sum;
sum = a + b;
console.log(sum);
a = b;
b = sum;
sum = a + b;
console.log(sum);
`,
}
export default solutions
