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
      idiom: '`(n + 1) / 2` is how whole division rounds up. You will use it for pages, buses and boxes.',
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
      idiom: 'What stands before the call happens on the way in, what stands after it on the way out.',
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
      idiom: 'This is the subset sum problem. Every further note can double the number of choices.',
    },
  },
}
export default pack
