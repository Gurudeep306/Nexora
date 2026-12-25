import type { PackSolutions } from '../../pack'
import { BT, prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
// This part reads d.
const d = require("fs").readFileSync(0, "utf8").trim();

console.log(Number(d) * 2);
`,
  room: prog`
// This part reads s.
const s = require("fs").readFileSync(0, "utf8").trim();

const left = 20 - new TextEncoder().encode(s).length;
console.log(s, left);
`,
  quoted: prog`
// This part reads name.
const name = require("fs").readFileSync(0, "utf8").trim();

console.log(${BT}"C:\\${'$'}{name}"${BT});
`,
  report: prog`
// This part reads name, right and total.
const [name, right, total] = require("fs").readFileSync(0, "utf8").trim().split(" ");

console.log(${BT}${'$'}{name} scored ${'$'}{right} of ${'$'}{total}${BT});
`,
  hat: prog`
// This part reads s.
const s = require("fs").readFileSync(0, "utf8").trim();

console.log("h" + s.slice(1));
`,
}
export default solutions
