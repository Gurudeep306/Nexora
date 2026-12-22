import type { PackSolutions } from '../../pack'
import { BT, prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
const d = "7";
console.log(Number(d) * 2);
`,
  room: prog`
const s = "नमस्ते";
const left = 20 - new TextEncoder().encode(s).length;
console.log(s, left);
`,
  quoted: prog`
console.log("\"C:\\temp\"");
`,
  report: prog`
const name = "Asha";
const right = 37;
const total = 40;
console.log(${BT}${'$'}{name} scored ${'$'}{right} of ${'$'}{total}${BT});
`,
  cut: prog`
const s = "cat";
console.log(s.replace("a", "u"));
`,
}
export default solutions
