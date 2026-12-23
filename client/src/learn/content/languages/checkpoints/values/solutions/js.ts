import type { PackSolutions } from '../../../pack'
import { BT, prog } from '../../../prog'
import { swap } from '../../../swap'

const read = prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const place = lines[0];
const [bill, people] = lines[1].split(" ").map(Number);
console.log(${BT}${'$'}{place}: ${'$'}{bill} rupees for ${'$'}{people} people${BT});
`
const share = read + prog`
console.log(${BT}Each: ${'$'}{Math.trunc(bill / people)}, left over: ${'$'}{bill % people}${BT});
`
const tip = swap(share, ['map(Number);\n', 'map(Number);\nconst percent = Number(lines[2]);\n']) + prog`
const tip = bill * percent / 100;
console.log(${BT}With tip: ${'$'}{(bill + tip).toFixed(2)}${BT});
`
const tidy = tip + prog`
console.log("Tip " + tip.toFixed(2).padStart(10));
console.log("Each" + ((bill + tip) / people).toFixed(2).padStart(10));
`

const solutions: PackSolutions = {
  read,
  share,
  tip,
  tidy,
  notes: prog`
let amount = Number(require("fs").readFileSync(0, "utf8"));
const n500 = Math.trunc(amount / 500);
amount %= 500;
const n100 = Math.trunc(amount / 100);
amount %= 100;
console.log(n500, n100, Math.trunc(amount / 10), amount % 10);
`,
  secret: prog`
const [letter, word] = require("fs").readFileSync(0, "utf8").split(" ");
const k = Number(word);
const place = letter.codePointAt(0) - "A".codePointAt(0);
console.log(String.fromCodePoint("A".codePointAt(0) + (place + k) % 26));
`,
}
export default solutions
