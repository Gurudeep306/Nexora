import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    better: {
      starter: prog`
// This part reads the old marks and the new ones.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const old = lines[1].split(" ").map(Number);
const now = lines[2].split(" ").map(Number);

let count = 0;
let gained = 0;
// your code here
console.log(count, gained);
`,
      idiom: 'JavaScript has no `zip`. `entries()` gives the position, and with it the partner in the other list.',
    },
    bicycle: {
      starter: prog`
// This part reads price and money, day by day.
const words = require("fs").readFileSync(0, "utf8").trim().split(/\s+/);
const price = Number(words.shift());
const money = words.map(Number);

const day = 0;    // your code here
console.log(day > 0 ? day : "not yet");
`,
      idiom: "`forEach` can't be stopped. When the walk should end early, use `for … of` with `break`.",
    },
    'short-name': {
      starter: prog`
// This part reads the line name.
const name = require("fs").readFileSync(0, "utf8").trimEnd();

console.log(name);    // your code here
`,
      idiom: '`join()` without anything between the brackets puts commas in. For no gap, write `join("")`.',
    },
    'empty-shop': {
      starter: prog`
// This part reads the visits: a list of pairs.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const visits = lines.slice(1).map((line) => line.split(" ").map(Number));

const empty = 0;    // your code here
console.log(empty);
`,
      idiom: 'Without `(a, b) => …`, `sort` compares as text, and 100 comes before 20.',
    },
  },
}
export default pack
