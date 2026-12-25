import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    weeks: {
      starter: prog`
const words = require("fs").readFileSync(0, "utf8").trim().split(" ");

let total = 0;
let days = 0;
for (const word of words) {
  const steps = Number(word);
  total += steps;
  days++;
  if (days === 7) {
    console.log(total);
    days = 0;
  }
}
if (days > 0) {
  console.log(total);
}
`,
      idiom: 'The line `debugger;` inside the `if` stops the program there, when it runs with `node inspect`.',
    },
    order: {
      starter: prog`
function inOrder(xs) {
  let ok = true;
  for (let i = 1; i < xs.length; i++) {
    ok = xs[i] >= xs[i - 1];
  }
  return ok;
}

const row = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
console.log(inOrder(row) ? "yes" : "no");
`,
      idiom: '`row.every((x, i) => i === 0 || x >= row[i - 1])` asks every child, and stops at the first no.',
    },
    votes: {
      starter: prog`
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
  }
}
console.log(best, counts.get(best));
`,
      idiom: '`console.table(counts)` shows the whole map at once. That is handy when you look for the wrong half.',
    },
    middle: {
      starter: prog`
function middle(a, b, c) {
  if (a <= b && b <= c) return b;
  if (a <= c && c <= b) return c;
  if (b <= a && a <= c) return a;
  if (b <= c && c <= a) return b;
  if (c <= a && a <= b) return a;
  return c;
}

const [a, b, c] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(middle(a, b, c));
`,
      idiom: 'No branches at all: `[a, b, c].sort((x, y) => x - y)[1]`.',
    },
  },
}
export default pack
