import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  reminders: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

for (const line of lines) {
  const [word, ms] = line.split(" ");
  setTimeout(() => console.log(word), Number(ms));
}
console.log(lines.length, "set");
`,
  simulate: prog`
const fs = require("fs");
const [first, ...rest] = fs.readFileSync(0, "utf8").trim().split("\n");

const sets = {}; // sets["T1"] is ["P2"]
for (const line of rest) {
  const [who, names] = line.split(": ");
  sets[who] = names.split(" ");
}

const P = [];
const T = [];
function setUp(names) {
  for (const x of names) (x[0] === "P" ? P : T).push(x);
}

setUp(first.split(" "));
while (P.length > 0 || T.length > 0) {
  const x = P.length > 0 ? P.shift() : T.shift();
  console.log(x);
  setUp(sets[x] ?? []);
}
`,
  portions: prog`
const fs = require("fs");
const [n, size] = fs.readFileSync(0, "utf8").split(" ").map(Number);

setTimeout(() => console.log("click"));

let sum = 0;
function portion(from) {
  const to = Math.min(from + size - 1, n);
  for (let i = from; i <= to; i++) sum += i;
  console.log("up to", to);
  if (to < n) {
    setTimeout(() => portion(to + 1));
  } else {
    console.log("sum", sum);
  }
}
portion(1);
`,
  both: prog`
const fs = require("fs");
const [a, x, b, y] = fs.readFileSync(0, "utf8").trim().split(" ");

function both(f, g, done) {
  const results = [];
  let ready = 0;
  const take = (place) => (value) => {
    results[place] = value;
    ready++;
    if (ready === 2) done(results);
  };
  f(take(0));
  g(take(1));
}

both(
  (cb) => setTimeout(() => cb(a), Number(x)),
  (cb) => setTimeout(() => cb(b), Number(y)),
  (results) => console.log(results),
);
`,
}
export default solutions
