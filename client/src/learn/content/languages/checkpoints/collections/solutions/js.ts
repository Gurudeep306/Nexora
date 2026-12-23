import type { PackSolutions } from '../../../pack'
import { BT, prog } from '../../../prog'
import { swap } from '../../../swap'

const sum = prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const n = Number(lines[0]);
let total = 0;
for (let i = 1; i <= n; i++) {
  const [item, pieces, price] = lines[i].split(" ");
  const money = Number(pieces) * Number(price);
  total += money;
}
console.log(${BT}${'$'}{n} sales, ${'$'}{total} rupees${BT});
`
const biggest = swap(sum, ['let total = 0;\n', 'let total = 0;\nlet best = 0;\nlet bestItem = "";\n'], ['  total += money;\n', '  total += money;\n  if (money > best) {\n    best = money;\n    bestItem = item;\n  }\n']) + prog`
console.log(${BT}Biggest: ${'$'}{bestItem}, ${'$'}{best}${BT});
`
const items = swap(biggest, ['let bestItem = "";\n', 'let bestItem = "";\nconst sold = new Map();\n'], ['  total += money;\n', '  total += money;\n  sold.set(item, (sold.get(item) ?? 0) + money);\n']) + prog`
for (const [item, money] of sold) {
  console.log(item, money);
}
`
const top = items + prog`
const names = [...sold.keys()].sort((a, b) => sold.get(b) - sold.get(a));
for (let i = 0; i < names.length && i < 3; i++) {
  console.log(${BT}${'$'}{i + 1}. ${'$'}{names[i]} ${'$'}{sold.get(names[i])}${BT});
}
`

const solutions: PackSolutions = {
  sum,
  biggest,
  items,
  top,
  seats: prog`
const lines = require("fs").readFileSync(0, "utf8").trim().split("\n");
const [rows, k] = lines[0].split(" ").map(Number);
let found = "none";
for (let number = 1; number <= rows; number++) {
  if (lines[number].includes(".".repeat(k))) {
    found = number;
    break;
  }
}
console.log(found);
`,
  both: prog`
const lines = require("fs").readFileSync(0, "utf8").trim().split("\n");
const first = new Set(lines[0].split(" "));
const second = new Set(lines[1].split(" "));
for (const thing of [...first].sort()) {
  if (second.has(thing)) console.log(thing);
}
`,
}
export default solutions
