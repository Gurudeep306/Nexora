import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  find: prog`
const fs = require("fs");
const words = fs.readFileSync(0, "utf8").trim().split(" ");

const a = { x: 1 };
const b = Object.create(a);
b.y = 2;
const c = Object.create(b);
c.z = 3;

function steps(o, key) {
  let n = 0;
  let now = o;
  while (now !== null) {
    if (Object.hasOwn(now, key)) return n;
    now = Object.getPrototypeOf(now);
    n++;
  }
  return "-";
}

for (const w of words) console.log(w, steps(c, w));
`,
  scopes: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

let now = Object.create(null);
for (const line of lines) {
  const [what, name, value] = line.split(" ");
  if (what === "let") now[name] = value;
  if (what === "get") console.log(now[name] ?? "-");
  if (what === "open") now = Object.create(now);
  if (what === "close") now = Object.getPrototypeOf(now);
}
`,
  build: prog`
const fs = require("fs");
const [x, y] = fs.readFileSync(0, "utf8").split(" ").map(Number);

function Point(x, y) {
  this.x = x;
  this.y = y;
}
Point.prototype.sum = function () {
  return this.x + this.y;
};

function build(F, ...args) {
  const o = Object.create(F.prototype);
  F.call(o, ...args);
  return o;
}

const p = build(Point, x, y);
console.log(p.sum());
console.log(p instanceof Point);
`,
  'is-a': prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const values = {
  list: [1],
  problem: new TypeError("x"),
  map: new Map(),
  bare: Object.create(null),
};
const kinds = { Array, Object, Map, Error };

function isA(o, F) {
  let p = Object.getPrototypeOf(o);
  while (p !== null) {
    if (p === F.prototype) return true;
    p = Object.getPrototypeOf(p);
  }
  return false;
}

for (const line of lines) {
  const [v, k] = line.split(" ");
  console.log(isA(values[v], kinds[k]) ? "yes" : "no");
}
`,
}
export default solutions
