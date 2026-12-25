import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  better: prog`
// This part reads the old marks and the new ones.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const old = lines[1].split(" ").map(Number);
const now = lines[2].split(" ").map(Number);

let count = 0;
let gained = 0;
for (const [i, mark] of now.entries()) {
  if (mark > old[i]) {
    count++;
    gained += mark - old[i];
  }
}
console.log(count, gained);
`,
  bicycle: prog`
// This part reads price and money, day by day.
const words = require("fs").readFileSync(0, "utf8").trim().split(/\s+/);
const price = Number(words.shift());
const money = words.map(Number);

let saved = 0;
let day = 0;
for (const [i, coins] of money.entries()) {
  saved += coins;
  if (saved >= price) {
    day = i + 1;
    break;
  }
}
console.log(day > 0 ? day : "not yet");
`,
  'short-name': prog`
// This part reads the line name.
const name = require("fs").readFileSync(0, "utf8").trimEnd();

const letters = name
  .split(" ")
  .map((word) => word[0])
  .filter((letter) => letter >= "A" && letter <= "Z");
console.log(letters.join(""));
`,
  'empty-shop': prog`
// This part reads the visits: a list of pairs.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const visits = lines.slice(1).map((line) => line.split(" ").map(Number));

visits.sort((a, b) => a[0] - b[0]);
let empty = 0;
let latest = visits[0][1];
for (const [begin, end] of visits) {
  if (begin > latest) {
    empty += begin - latest;
  }
  latest = Math.max(latest, end);
}
console.log(empty);
`,
}
export default solutions
