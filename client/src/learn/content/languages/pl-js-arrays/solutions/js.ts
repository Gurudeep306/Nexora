import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  without: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");
const old = lines[0].split(" ").map(Number);
const place = Number(lines[1]);

function without(xs, i) {
  return xs.toSpliced(i, 1);
}

const fresh = without(old, place);
console.log(fresh.join(" "));
console.log(old.join(" "));
`,
  versions: prog`
const fs = require("fs");
const versions = fs.readFileSync(0, "utf8").trim().split(" ");

const parts = (v) => v.split(".").map(Number);
versions.sort((a, b) => {
  const [a1, a2] = parts(a);
  const [b1, b2] = parts(b);
  return a1 - b1 || a2 - b2;
});

console.log(versions.join(" "));
`,
  rising: prog`
const fs = require("fs");
const xs = fs.readFileSync(0, "utf8").trim().split(" ").map(Number);

const place = xs.findIndex((x, i) => i > 0 && x <= xs[i - 1]);
console.log(place === -1 ? "rising" : place);
`,
  'who-owes': prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const sum = lines.reduce((sum, line) => {
  const [name, amount] = line.split(" ");
  sum[name] = (sum[name] ?? 0) + Number(amount);
  return sum;
}, {});

const rows = Object.entries(sum).sort((a, b) => b[1] - a[1]);
for (const [name, total] of rows) console.log(name, total);
`,
}
export default solutions
