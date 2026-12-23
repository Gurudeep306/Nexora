import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'js',
  starter: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const n = Number(lines[0]);
for (let i = 1; i <= n; i++) {
  const [item, pieces, price] = lines[i].split(" ");
  console.log(item, Number(pieces), Number(price));
}
`,
  idioms: {
    sum: 'Work out `money` once per sale. The next steps need it too.',
    biggest: 'Keep the money and the name side by side, and change both in one `if`.',
    items: 'A `Map` keeps the order in which things were added, so no extra list is needed.',
    top: '`[...sold.keys()].sort(…).slice(0, 3)`: a copy of the names, sorted, the first three.',
    seats: '`row.includes(".".repeat(k))` asks the whole question at once.',
    both: '`[...new Set(first)]` has every thing once, and can be filtered and sorted.',
  },
  tasks: {
    seats: { starter: prog`
const lines = require("fs").readFileSync(0, "utf8").trim().split("\n");
const [rows, k] = lines[0].split(" ").map(Number);
const hall = lines.slice(1);
console.log(hall, rows, k);
` },
    both: { starter: prog`
const lines = require("fs").readFileSync(0, "utf8").trim().split("\n");
const first = lines[0].split(" ");
const second = lines[1].split(" ");
console.log(first, second);
` },
  },
  questions: {
    places: { code: 'const xs = [{=a}, {=b}, {=c}, {=d}];\nxs[1] = xs[2];\nconsole.log(xs[1] + xs[3]);' },
    fields: { code: 'const line = "{=s}";\nconst pieces = line.split(",");\nconsole.log(pieces.length);' },
    all: { code: 'const xs = [{=a}, {=b}, {=c}];\nlet total = 0;\nfor (let i = 1; i < xs.length; i++) {\n  total += xs[i];\n}\nconsole.log(total);', line: 3, fix: 'for (let i = 0; i < xs.length; i++) {', why: 'The first number is at place 0. Starting at 1 leaves it out.' },
    column: { code: 'const grid = [[1, 2, 3], [4, 5, 6]];\nlet total = 0;\nfor (const row of grid) {\n  total += row[{=c}];\n}\nconsole.log(total);' },
    letters: { code: 'const count = new Map();\nfor (const ch of "{=w}") {\n  count.set(ch, (count.get(ch) ?? 0) + 1);\n}\nconsole.log(count.get("{=x}"), count.size);' },
    cheaper: { code: 'let total = 0;\nfor (const p of [{=a}, {=b}, {=c}]) {\n  if (p < 100) continue;\n  total += p - 10;\n}\nconsole.log(total);' },
    tea: { code: 'const sales = [["tea", {=a}], ["pen", {=b}], ["tea", {=c}]];\nconst sold = { tea: 0, pen: 0 };\nfor (const [item, pieces] of sales) {\n  sold[item] = pieces;\n}\nconsole.log(sold.tea);', line: 4, fix: '  sold[item] += pieces;', why: 'The second tea replaces the first one. The new pieces have to be added to the old.' },
    around: { code: 'const word = "{=w}";\nlet out = "";\nfor (const ch of word) {\n  out = ch + out;\n}\nconsole.log(out);' },
    marks: { code: 'const marks = [{=a}, {=b}, {=c}];\nmarks.sort((a, b) => a - b);\nconsole.log(marks.join(" "));', line: 2, fix: 'marks.sort((a, b) => b - a);', why: '`a - b` puts the smaller one first. Turned around, the larger one comes first.' },
    different: { code: 'const seen = new Set();\nfor (const x of [{=a}, {=b}, {=c}, {=d}, {=e}]) {\n  seen.add(x);\n}\nconsole.log(seen.size);' },
  },
}
export default pack
