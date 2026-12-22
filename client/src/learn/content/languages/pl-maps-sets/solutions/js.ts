import type { PackSolutions } from '../../pack'
import { BT, prog } from '../../prog'
import { READ } from '../in/js'

const place = `${BT}\${x},\${y}${BT}`

const solutions: PackSolutions = {
  'phone-book': prog`
const lines = ${READ}.split("\n");
const n = Number(lines[0]);
const book = new Map();
for (let i = 1; i <= n; i++) {
  const [name, number] = lines[i].split(" ");
  book.set(name, number);
}
console.log(book.get(lines[n + 1]) ?? "none");
`,
  'no-repeats': prog`
const xs = ${READ}.split(" ").map(Number);
const seen = new Set();
for (const x of xs) {
  if (!seen.has(x)) {
    console.log(x);
    seen.add(x);
  }
}
`,
  anagram: prog`
const [a, b] = ${READ}.split(" ");
const count = new Map();
for (const c of a) count.set(c, (count.get(c) ?? 0) + 1);
for (const c of b) count.set(c, (count.get(c) ?? 0) - 1);
let same = true;
for (const n of count.values()) {
  if (n !== 0) same = false;
}
console.log(same ? "yes" : "no");
`,
  'word-count': prog`
const words = ${READ}.split(" ");
const count = new Map();
for (const w of words) count.set(w, (count.get(w) ?? 0) + 1);
for (const w of [...count.keys()].sort()) {
  console.log(w, count.get(w));
}
`,
  walk: prog`
const moves = ${READ};
let x = 0, y = 0;
const seen = new Set(["0,0"]);
for (const m of moves) {
  if (m === "L") x--;
  else if (m === "R") x++;
  else if (m === "U") y++;
  else y--;
  seen.add(${place});
}
console.log(seen.size);
`,
}
export default solutions
