import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  backwards: prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
for (let i = xs.length - 1; i >= 0; i--) {
  console.log(xs[i]);
}
`,
  lookup: prog`
const [i, ...xs] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (i >= 0 && i < xs.length) {
  console.log(xs[i]);
} else {
  console.log("none");
}
`,
  undo: prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const kept = [];
for (const x of xs) {
  if (x !== 0) {
    kept.push(x);
  } else if (kept.length > 0) {
    kept.pop();
  }
}
for (const x of kept) {
  console.log(x);
}
`,
  room: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
let capacity = 4;
while (capacity < n) {
  capacity *= 2;
}
console.log(capacity);
`,
}
export default solutions
