import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    inside: {
      starter: prog`
// This part reads the names.
const names = require("fs").readFileSync(0, "utf8").trim().split(" ");

const inside = new Set();
// your code here
console.log(inside.size);
`,
      idiom: '`delete` says whether the name was there: `if (!inside.delete(name)) inside.add(name);`.',
    },
    socks: {
      starter: prog`
// This part reads the socks.
const socks = require("fs").readFileSync(0, "utf8").trim().split(" ");

const pairs = 0;    // your code here
console.log(pairs);
`,
      idiom: '`count.get(sock) ?? 0` gives 0 for a new colour. Without it, `undefined + 1` is `NaN`.',
    },
    letters: {
      starter: prog`
// This part reads the names.
const names = require("fs").readFileSync(0, "utf8").trim().split(" ");

console.log(names[0]);    // your code here
`,
      idiom: 'A `Map` keeps its keys in the order they came. To print them sorted, sort a list of the keys.',
    },
    tickets: {
      starter: prog`
// This part reads the tickets into a map: next.get(from) is to.
const words = require("fs").readFileSync(0, "utf8").trim().split(" ");
const next = new Map();
for (let i = 0; i < words.length; i += 2) next.set(words[i], words[i + 1]);

console.log(words[0]);    // your code here
`,
      idiom: '`[...next.keys()].find((from) => !reached.has(from))` finds the first city in one line.',
    },
  },
}
export default pack
