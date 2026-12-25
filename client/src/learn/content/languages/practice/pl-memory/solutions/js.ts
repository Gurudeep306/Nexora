import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  joined: prog`
function joined(a, b) {
  const fresh = [];
  for (const x of a) {
    fresh.push(x);
  }
  for (const x of b) {
    fresh.push(x);
  }
  return fresh;
}

// This part reads the two lists.
const [n, m, ...words] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const a = words.slice(0, n);
const b = words.slice(n);

const fresh = joined(a, b);
console.log(a.join(" "));
console.log(b.join(" "));
console.log(fresh.join(" "));
`,
  photos: prog`
const boxes = [0, 0, 0];
const photos = [];

// This part reads one box after the other.
for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  const box = Number(word);
  boxes[box - 1]++;
  photos.push([...boxes]);
}

for (const photo of photos) {
  console.log(photo.join(" "));
}
`,
  highest: prog`
// This part reads the log.
const log = require("fs").readFileSync(0, "utf8").trim().split(" ");

let best = [];
const stack = [];
for (const word of log) {
  if (word === "-") {
    stack.pop();
  } else {
    stack.push(word);
    if (stack.length > best.length) {
      best = [...stack];
    }
  }
}
console.log(best.join(" "));
`,
  named: prog`
const holds = new Map();    // name -> number of its block

let made = 0;
// This part reads line by line: x is the name to change, y is new, none or a name.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
for (const line of lines) {
  const [x, y] = line.split(" ");
  if (y === "new") {
    made++;
    holds.set(x, made);
  } else if (y === "none") {
    holds.set(x, 0);
  } else {
    holds.set(x, holds.get(y));
  }
}

const alive = new Set(holds.values());
alive.delete(0);
console.log(alive.size);
`,
}
export default solutions
