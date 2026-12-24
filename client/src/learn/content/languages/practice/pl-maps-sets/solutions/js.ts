import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  inside: prog`
// This part reads the names.
const names = require("fs").readFileSync(0, "utf8").trim().split(" ");

const inside = new Set();
for (const name of names) {
  if (inside.has(name)) {
    inside.delete(name);
  } else {
    inside.add(name);
  }
}
console.log(inside.size);
`,
  socks: prog`
// This part reads the socks.
const socks = require("fs").readFileSync(0, "utf8").trim().split(" ");

const count = new Map();
for (const sock of socks) {
  count.set(sock, (count.get(sock) ?? 0) + 1);
}
let pairs = 0;
for (const n of count.values()) {
  pairs += Math.floor(n / 2);
}
console.log(pairs);
`,
  letters: prog`
// This part reads the names.
const names = require("fs").readFileSync(0, "utf8").trim().split(" ");

const groups = new Map();
for (const name of names) {
  if (!groups.has(name[0])) {
    groups.set(name[0], []);
  }
  groups.get(name[0]).push(name);
}
for (const letter of [...groups.keys()].sort()) {
  console.log(letter, groups.get(letter).join(" "));
}
`,
  tickets: prog`
// This part reads the tickets into a map: next.get(from) is to.
const words = require("fs").readFileSync(0, "utf8").trim().split(" ");
const next = new Map();
for (let i = 0; i < words.length; i += 2) next.set(words[i], words[i + 1]);

const reached = new Set(next.values());
let city = "";
for (const from of next.keys()) {
  if (!reached.has(from)) {
    city = from;
  }
}
console.log(city);
while (next.has(city)) {
  city = next.get(city);
  console.log(city);
}
`,
}
export default solutions
