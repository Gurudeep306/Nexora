import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  double: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trimEnd().split("\n");

for (const line of lines) {
  const n = Number(line);
  if (line.trim() === "" || Number.isNaN(n)) {
    console.log("no");
  } else {
    console.log(2 * n);
  }
}
`,
  own: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

function loose(a, b) {
  if (typeof a === typeof b) return a === b;
  if (a === null || b === null) return false;
  return Number(a) === Number(b);
}

for (const line of lines) {
  const [a, b] = JSON.parse(line);
  console.log(loose(a, b));
}
`,
  settings: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

for (const line of lines) {
  const s = JSON.parse(line);
  const size = s.size ?? 14;
  const name = s.name ?? "guest";
  const dark = s.dark ?? true;
  console.log("size=" + size + " name=" + name + " dark=" + dark);
}
`,
  time: prog`
const fs = require("fs");
const parts = fs.readFileSync(0, "utf8").trim().split(" ");

class Time {
  constructor(text) {
    [this.h, this.m] = text.split(":").map(Number);
  }
  valueOf() {
    return this.h * 60 + this.m;
  }
  toString() {
    return this.h + ":" + String(this.m).padStart(2, "0");
  }
}

const [a, b] = parts.map((p) => new Time(p));
console.log(String(a), "to", String(b));
console.log(b - a);
console.log(a < b ? "in order" : "wrong order");
`,
}
export default solutions
