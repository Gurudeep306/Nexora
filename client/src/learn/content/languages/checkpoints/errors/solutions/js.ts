import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const read = prog`
const fs = require("fs");
const [first, ...lines] = fs.readFileSync(0, "utf8").trim().split("\n");
const [month, count] = first.split(" ");

const good = [];
for (let i = 1; i <= Number(count); i++) {
  const [name, text] = lines[i - 1].split(" ");
  const amount = Number(text);
  if (Number.isNaN(amount)) console.log("Line " + i + ": not a number");
  else good.push(name + " " + amount);
}
console.log("Good lines:", good.length);
`
const check = swap(
  read,
  ['const good = [];\n', `function toAmount(text) {
  const amount = Number(text);
  if (Number.isNaN(amount)) throw new Error("not a number");
  if (amount <= 0) throw new Error("not above 0");
  return amount;
}

const good = [];
`],
  [`  const amount = Number(text);
  if (Number.isNaN(amount)) console.log("Line " + i + ": not a number");
  else good.push(name + " " + amount);
`, `  try {
    good.push(name + " " + toAmount(text));
  } catch (e) {
    console.log("Line " + i + ": " + e.message);
  }
`],
)
const save = check + `
fs.writeFileSync(month + ".txt", "");
for (const line of good) fs.appendFileSync(month + ".txt", line + "\\n");

let saved = 0;
let total = 0;
for (const line of fs.readFileSync(month + ".txt", "utf8").trimEnd().split("\\n")) {
  saved++;
  total += Number(line.split(" ")[1]);
}
console.log(month + ".txt: lines " + saved + ", sum " + total);
`
const find =
  swap(save, ['const good = [];\n', `function most(month) {
  let bestName = "nobody";
  let best = 0;
  for (const line of fs.readFileSync(month + ".txt", "utf8").trimEnd().split("\\n")) {
    const [name, amount] = line.split(" ");
    if (Number(amount) > best) {
      bestName = name;
      best = Number(amount);
    }
  }
  return "most from " + bestName + ", " + best;
}

const good = [];
`]) + `
const wanted = lines[Number(count)];
try {
  console.log(wanted + ": " + most(wanted));
} catch (e) {
  if (e.code !== "ENOENT") throw e;
  console.log(wanted + ": no file");
}
`

const solutions: PackSolutions = {
  read,
  check,
  save,
  find,
  second: prog`
const marks = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);

let best = 0;
let second = 0;
for (const mark of marks) {
  if (mark > best) {
    second = best;
    best = mark;
  } else if (mark < best && mark > second) {
    second = mark;
  }
}
console.log(second);
`,
  warmest: prog`
const fs = require("fs");
fs.writeFileSync("room.txt", fs.readFileSync(0, "utf8"));

const readings = [];
let errors = 0;
for (const line of fs.readFileSync("room.txt", "utf8").trimEnd().split("\n")) {
  if (line === "") continue;
  const n = Number(line);
  if (Number.isNaN(n)) errors++;
  else readings.push(n);
}
if (readings.length > 0) console.log(Math.max(...readings), errors);
else console.log("no readings");
`,
}
export default solutions
