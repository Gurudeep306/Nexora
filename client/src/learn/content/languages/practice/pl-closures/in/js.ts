import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    'two-ways': {
      starter: prog`
function showAll(xs, f) {
  // your code here
}

// This part reads xs.
const xs = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

showAll(xs, (n) => n * 2);
// and once more, with a function that squares
`,
      idiom: '`xs.map(f)` makes a new list of all results. You will write it every day.',
    },
    'two-counters': {
      starter: prog`
function makeCounter() {
  let last = 0;
  return () => {
    last++;
    return last;
  };
}

// This part reads people.
const people = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const one = makeCounter();
for (const person of people) {
  // everybody asks the same counter
  console.log(one());
}
`,
      idiom: 'Private memory like `last` is what closures are used for most in JavaScript.',
    },
    'first-above': {
      starter: prog`
function findFirst(xs, test) {
  // your code here
  console.log("none");
}

// This part reads limit and xs.
const [limit, ...xs] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

findFirst(xs, (x) => true); // not always
`,
      idiom: 'Lists have it: `xs.find((x) => x > limit)`. It gives `undefined` when nothing passes.',
    },
    recipe: {
      starter: prog`
// This part reads x and steps.
let [x, ...steps] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const recipe = [];
// your code here
console.log(x);
`,
      idiom: '`recipe.reduce((value, f) => f(value), x)` runs them all in one line.',
    },
  },
}
export default pack
