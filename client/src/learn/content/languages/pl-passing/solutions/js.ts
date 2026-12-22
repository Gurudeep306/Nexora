import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  thrice: prog`
function grow(n) {
  return n + 10;
}

let x = Number(require("fs").readFileSync(0, "utf8"));
x = grow(x);
x = grow(x);
x = grow(x);
console.log(x);
`,
  swap: prog`
function swapped(p, q) {
  return [q, p];
}

let [a, b] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
[a, b] = swapped(a, b);
console.log(a, b);
`,
  raise: prog`
function raiseAll(xs, k) {
  for (let i = 0; i < xs.length; i++) xs[i] += k;
}

const [first, second] = require("fs").readFileSync(0, "utf8").split("\n");
const xs = second.trim().split(" ").map(Number);
raiseAll(xs, Number(first));
console.log(...xs);
`,
  middle: prog`
function middle(xs) {
  const own = [...xs].sort((a, b) => a - b);
  return own[(own.length - 1) / 2];
}

const xs = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(middle(xs));
console.log(...xs);
`,
  cheer: prog`
function shout(s) {
  return s + "!";
}

let [word, n] = require("fs").readFileSync(0, "utf8").trim().split(" ");
for (let i = 0; i < Number(n); i++) word = shout(word);
console.log(word);
`,
}
export default solutions
