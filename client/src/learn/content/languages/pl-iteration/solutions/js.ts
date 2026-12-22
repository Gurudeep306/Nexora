import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { READ } from '../in/js'

const solutions: PackSolutions = {
  groups:
    READ +
    prog`
const it = words.map(Number).values();
for (const n of it) {
  let sum = 0;
  for (let i = 0; i < n; i++) sum += it.next().value;
  console.log(sum);
}
`,
  winners:
    READ +
    prog`
const n = Number(words[0]);
const names = words.slice(1, n + 1);
const marks = words.slice(n + 1).map(Number);
const rows = names.map((name, i) => [name, marks[i]]);
rows.sort((a, b) => b[1] - a[1]);
for (const [i, [name]] of rows.entries()) {
  console.log(i + 1, name);
}
`,
  sale:
    READ +
    prog`
const prices = words.map(Number);
const fresh = prices.filter((p) => p >= 100).map((p) => p - 10);
for (const p of fresh) console.log(p);
console.log("total", fresh.reduce((t, p) => t + p, 0));
`,
  mirror:
    READ +
    prog`
const [n, k] = words.map(Number);

function* from(x) {
  for (; ; x++) yield x;
}

from(n + 1)
  .filter((x) => String(x) === [...String(x)].reverse().join(""))
  .take(k)
  .forEach((x) => console.log(x));
`,
  turns:
    READ +
    prog`
const [a, b] = words.map(Number);

function* steps(x) {
  while (x !== 1) {
    yield x;
    x = x % 2 === 0 ? x / 2 : 3 * x + 1;
  }
  yield 1;
}

const both = [steps(a), steps(b)];
let going = true;
while (going) {
  going = false;
  for (const it of both) {
    const { value, done } = it.next();
    if (done) continue;      // this one is over
    console.log(value);
    going = true;
  }
}
`,
}
export default solutions
