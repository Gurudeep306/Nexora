import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
// This part reads today.
const today = Number(require("fs").readFileSync(0, "utf8"));

const code = 0b100101;
console.log(code + today);
`,
  changed: prog`
// This part reads before and after.
const [before, after] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(before ^ after);
`,
  power: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

console.log(1 << n);
`,
  'switch-off': prog`
// This part reads lights.
const lights = Number(require("fs").readFileSync(0, "utf8"));

console.log(lights & ~8);
`,
  pack: prog`
// This part reads r, g and b.
const [r, g, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log((r << 16) | (g << 8) | b);
`,
}
export default solutions
