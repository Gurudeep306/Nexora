import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  recent: prog`
const fs = require("fs");
const words = fs.readFileSync(0, "utf8").trim().split(" ");

const recent = new Set();
for (const w of words) {
  recent.delete(w);
  recent.add(w);
  if (recent.size > 3) {
    const [oldest] = recent;
    recent.delete(oldest);
  }
}
console.log([...recent].join(" "));
`,
  squares: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const visits = new Map();
for (const line of lines) {
  const [col, row] = line.split(" ").map(Number);
  const key = col + " " + row;
  visits.set(key, (visits.get(key) ?? 0) + 1);
}

const rows = [...visits].sort((a, b) => b[1] - a[1]);
console.log(visits.size);
console.log(rows[0][0]);
`,
  friends: prog`
const fs = require("fs");
const [first, second] = fs.readFileSync(0, "utf8").trim().split("\n");

const asha = new Set(first.split(" "));
const ravi = new Set(second.split(" "));

const show = (set) => console.log([...set].sort().join(" ") || "-");
show(asha.intersection(ravi));
show(asha.symmetricDifference(ravi));
`,
  memo: prog`
const fs = require("fs");
const asked = fs.readFileSync(0, "utf8").trim().split(" ").map(Number);

let ran = 0;
function total(cart) {
  ran++;
  return cart.items.reduce((sum, x) => sum + x, 0);
}

const known = new WeakMap();
function quick(cart) {
  if (!known.has(cart)) known.set(cart, total(cart));
  return known.get(cart);
}

const carts = [{ items: [10, 20] }, { items: [] }, { items: [5, 25] }];
for (const i of asked) console.log(quick(carts[i]));
console.log("total ran", ran, "times");
`,
}
export default solutions
