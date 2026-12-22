import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  hours: prog`
// This part reads minutes.
const minutes = Number(require("fs").readFileSync(0, "utf8"));

console.log(Math.trunc(minutes / 60), minutes % 60);
`,
  average: prog`
// This part reads a, b and c.
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(((a + b + c) / 3).toFixed(1));
`,
  'two-orders': prog`
// This part reads price and delivery.
const [price, delivery] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log((price * 3 + delivery) * 2);
`,
  percent: prog`
// This part reads right and total.
const [right, total] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(Math.trunc(right * 100 / total));
`,
  chain: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

console.log(String(3n ** BigInt(n)));
`,
}
export default solutions
