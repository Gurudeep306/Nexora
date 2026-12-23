import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

const slips: PackSlips = {
  chain: {
    rounded: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

console.log(String(BigInt(3 ** n)));
`,
    times: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

console.log(3 * n);
`,
  },
  hours: {
    swapped: prog`
// This part reads minutes.
const minutes = Number(require("fs").readFileSync(0, "utf8"));

console.log(minutes % 60, Math.trunc(minutes / 60));
`,
    all: prog`
// This part reads minutes.
const minutes = Number(require("fs").readFileSync(0, "utf8"));

console.log(Math.trunc(minutes / 60), minutes);
`,
  },
  average: {
    part: prog`
// This part reads a, b and c.
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log((a + b + c / 3).toFixed(1));
`,
    two: prog`
// This part reads a, b and c.
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(((a + b + c) / 3).toFixed(2));
`,
  },
  'two-orders': {
    books: prog`
// This part reads price and delivery.
const [price, delivery] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(price * 3 * 2 + delivery);
`,
    one: prog`
// This part reads price and delivery.
const [price, delivery] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(price * 3 + delivery);
`,
  },
  percent: {
    early: prog`
// This part reads right and total.
const [right, total] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(Math.trunc(right / total) * 100);
`,
    upside: prog`
// This part reads right and total.
const [right, total] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(Math.trunc(total * 100 / right));
`,
  },
}
export default slips
