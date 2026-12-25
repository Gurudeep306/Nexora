import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    'catch-them': {
      starter: prog`
function price(version, age) {
  if (version === 2) return age <= 12 || age >= 60 ? 10 : 20;
  if (version === 3) return age < 12 || age > 60 ? 10 : 20;
  if (version === 4) return age < 11 || age >= 60 ? 10 : 20;
  if (version === 5) return age < 12 || age >= 59 ? 10 : 20;
  return age < 12 || age >= 60 ? 10 : 20;
}

const version = Number(require("fs").readFileSync(0, "utf8"));

// each test: an age, and the price it should be
const tests = [
  [5, 10], [30, 20], [75, 10],
  // your tests here
];

let caught = false;
for (const [age, want] of tests) {
  if (price(version, age) !== want) caught = true;
}
console.log(caught ? "caught" : "all tests pass");
`,
      idiom: 'A list like this is a table of tests. A new case costs one line, and no new code.',
    },
    close: {
      starter: prog`
const numbers = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
for (let i = 0; i < numbers.length; i += 2) {
  const want = numbers[i];
  const got = numbers[i + 1];
  console.log(want, got);    // your code here
}
`,
      idiom: '`Math.abs(want - got)` gives the distance. In Jest you write `expect(got).toBeCloseTo(want)`.',
    },
    'should-fail': {
      starter: prog`
function share(sweets, children) {
  if (children === 0) throw new Error("no children");
  return Math.floor(sweets / children);
}

const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
for (const line of lines) {
  const [a, b, want] = line.split(" ");
  const sweets = Number(a);
  const children = Number(b);
  // your code here
  console.log(share(sweets, children), "wanted", want);
}
`,
      idiom: 'In Jest it is `expect(() => share(5, 0)).toThrow()`. The arrow keeps the call for `expect` to make.',
    },
    culprit: {
      starter: prog`
const [n, secret] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
let asked = 0;

// This part plays the test. The culprit is secret: use only works().
function works(i) {
  asked++;
  return i < secret;
}

const culprit = works(1) ? n : 1;    // your code here

console.log(asked > 10 ? "too many tests" : culprit);
`,
      idiom: 'Git does this for you: `git bisect` takes you to the middle again and again, until one change is left.',
    },
  },
}
export default pack
