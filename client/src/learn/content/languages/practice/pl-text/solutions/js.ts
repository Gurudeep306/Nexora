import type { PackSolutions } from '../../../pack'
import { BT, prog } from '../../../prog'

const solutions: PackSolutions = {
  initials: prog`
// This part reads first and last.
const words = require("fs").readFileSync(0, "utf8").trim().split(/\s+/);
const first = words[0];
const last = words[1];

console.log(${BT}${'$'}{first[0]}. ${'$'}{last[0]}.${BT});
`,
  seat: prog`
// This part reads row and seat.
const [row, seat] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const letter = String.fromCharCode("A".charCodeAt(0) + row - 1);
console.log(${BT}${'$'}{letter}${'$'}{seat}${BT});
`,
  'check-digit': prog`
// This part reads code.
const code = require("fs").readFileSync(0, "utf8").trim();

const sum = Number(code[0]) + Number(code[1]) + Number(code[2]);
console.log(sum % 10);
`,
  hidden: prog`
// This part reads code.
const code = require("fs").readFileSync(0, "utf8").trim();

const n = code.length;
console.log(${BT}${'$'}{code[0]}${'$'}{code[1]}***${'$'}{code[n - 2]}${'$'}{code[n - 1]}${BT});
`,
}
export default solutions
