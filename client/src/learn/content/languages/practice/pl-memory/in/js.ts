import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    joined: {
      starter: prog`
function joined(a, b) {
  return a;    // your code here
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
      idiom: '`[...a, ...b]` spreads both lists into a new one.',
    },
    photos: {
      starter: prog`
const boxes = [0, 0, 0];
const photos = [];

// This part reads one box after the other.
for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  const box = Number(word);
  boxes[box - 1]++;
  // your code here
}

for (const photo of photos) {
  console.log(photo.join(" "));
}
`,
      idiom: '`[...boxes]` spreads the amounts into a new list. `photos.push(boxes)` would keep the same one.',
    },
    highest: {
      starter: prog`
// This part reads the log.
const log = require("fs").readFileSync(0, "utf8").trim().split(" ");

let best = [];
// your code here
console.log(best.join(" "));
`,
      idiom: '`best = stack` would give one list two names. `[...stack]` or `stack.slice()` makes a second list.',
    },
    named: {
      starter: prog`
const holds = new Map();    // name -> number of its block

// your code here
// This part reads line by line: x is the name to change, y is new, none or a name.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
for (const line of lines) {
  const [x, y] = line.split(" ");
  holds.set(x, 0);
}

const alive = new Set();    // and here
console.log(alive.size);
`,
      idiom: 'The garbage collector asks the same question: which objects can still be reached? The rest may go.',
    },
  },
}
export default pack
