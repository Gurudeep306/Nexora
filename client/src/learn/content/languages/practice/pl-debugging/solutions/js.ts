import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  weeks: prog`
const words = require("fs").readFileSync(0, "utf8").trim().split(" ");

let total = 0;
let days = 0;
for (const word of words) {
  const steps = Number(word);
  total += steps;
  days++;
  if (days === 7) {
    console.log(total);
    total = 0;
    days = 0;
  }
}
if (days > 0) {
  console.log(total);
}
`,
  order: prog`
function inOrder(xs) {
  let ok = true;
  for (let i = 1; i < xs.length; i++) {
    if (xs[i] < xs[i - 1]) {
      ok = false;
    }
  }
  return ok;
}

const row = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
console.log(inOrder(row) ? "yes" : "no");
`,
  votes: prog`
const votes = require("fs").readFileSync(0, "utf8").trim().split(" ");

const counts = new Map();    // in the order of their first vote
for (const vote of votes) {
  counts.set(vote, (counts.get(vote) ?? 0) + 1);
}

let best = "";
let most = 0;
for (const [name, count] of counts) {
  if (count > most) {
    best = name;
    most = count;
  }
}
console.log(best, counts.get(best));
`,
  middle: prog`
function middle(a, b, c) {
  if (a <= b && b <= c) return b;
  if (a <= c && c <= b) return c;
  if (b <= a && a <= c) return a;
  if (b <= c && c <= a) return c;
  if (c <= a && a <= b) return a;
  return b;
}

const [a, b, c] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(middle(a, b, c));
`,
}
export default solutions
