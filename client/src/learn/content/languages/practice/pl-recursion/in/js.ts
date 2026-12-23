import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    rounds: {
      starter: prog`
function rounds(n) {
  return n;   // your code here
}

// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

console.log(rounds(n));
`,
      idiom: '`Math.ceil(n / 2)` rounds up and says so.',
    },
    brackets: {
      starter: prog`
function draw(n) {
  // your code here
}

// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

draw(n);
console.log();
`,
      idiom: 'Without recursion: `"(".repeat(n) + ")".repeat(n)`.',
    },
    mirror: {
      starter: prog`
function same(word) {
  return word.length === 1; // your code here
}

// This part reads word.
const word = require("fs").readFileSync(0, "utf8").trim();

console.log(same(word) ? "yes" : "no");
`,
      idiom: 'Without recursion: `word === [...word].reverse().join("")`.',
    },
    'exact-change': {
      starter: prog`
function canPay(notes, i, price) {
  return i === notes.length || price === 0;   // your code here
}

// This part reads price and notes.
const [price, ...notes] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const paid = canPay(notes, 0, price);
console.log(paid ? "yes" : "no");
`,
      idiom: '`notes.slice(i + 1)` would work too, but it copies the rest of the list at every call.',
    },
  },
}
export default pack
