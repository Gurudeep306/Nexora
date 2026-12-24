import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  save: prog`
const fs = require("fs");
const [, line] = fs.readFileSync(0, "utf8").split("\n");
const words = line.split(" ");

fs.writeFileSync("list.txt", "");
for (const word of words) {
  fs.appendFileSync("list.txt", word + "\n");
}

let number = 0;
for (const line of fs.readFileSync("list.txt", "utf8").trimEnd().split("\n")) {
  number++;
  console.log(number, line);
}
`,
  total: prog`
const fs = require("fs");
fs.writeFileSync("prices.txt", fs.readFileSync(0, "utf8"));

let items = 0;
let total = 0;
for (const line of fs.readFileSync("prices.txt", "utf8").trimEnd().split("\n")) {
  if (line === "") continue;
  items++;
  total += Number(line.split(" ")[1]);
}
console.log(items, total);
`,
  sum: prog`
const fs = require("fs");
fs.writeFileSync("marks.txt", fs.readFileSync(0, "utf8"));

function close(f) {
  fs.closeSync(f);
  console.log("closed");
}

function totalOf(f) {
  let total = 0;
  for (const line of fs.readFileSync(f, "utf8").trimEnd().split("\n")) {
    const n = Number(line);
    if (Number.isNaN(n)) throw new Error("no number");
    total += n;
  }
  return total;
}

const f = fs.openSync("marks.txt", "r");
try {
  console.log(totalOf(f));
} catch {
  console.log("bad line");
} finally {
  close(f);
}
`,
  best: prog`
const fs = require("fs");
const [old, line] = fs.readFileSync(0, "utf8").split("\n");
const score = Number(line);
if (old === "none") fs.rmSync("best.txt", { force: true });
else fs.writeFileSync("best.txt", old + "\n");

let best = -1;                  // lower than any score
try {
  best = Number(fs.readFileSync("best.txt", "utf8"));
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
if (score > best) fs.writeFileSync("best.txt", score + "\n");

console.log(fs.existsSync("best.txt") ? fs.readFileSync("best.txt", "utf8").trimEnd() : "no file");
`,
}
export default solutions
