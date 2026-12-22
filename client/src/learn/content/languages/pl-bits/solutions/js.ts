import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
const lamps = 0b100101;
console.log(lamps);
`,
  changed: prog`
const before = 29;
const after = 23;
console.log(before ^ after);
`,
  power: prog`
console.log(1 << 10);
`,
  'switch-off': prog`
const lights = 13;
console.log(lights & ~8);
`,
  pack: prog`
const r = 255;
const g = 136;
const b = 0;
console.log((r << 16) | (g << 8) | b);
`,
}
export default solutions
