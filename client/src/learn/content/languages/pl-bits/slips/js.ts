import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/js'

const slips: PackSlips = {
  lamps: {
    decimal: prog`
// This part reads today.
const today = Number(require("fs").readFileSync(0, "utf8"));

const code = 100101;
console.log(today + code);
`,
    reversed: prog`
// This part reads today.
const today = Number(require("fs").readFileSync(0, "utf8"));

const code = 0b101001;
console.log(code + today);
`,
    alone: swap(solutions.lamps, ['code + today', 'code']),
  },
  changed: {
    or: prog`
// This part reads before and after.
const [before, after] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(before | after);
`,
    minus: prog`
// This part reads before and after.
const [before, after] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(before - after);
`,
  },
  power: {
    two: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

console.log(2 << n);
`,
    turned: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

console.log(n << 1);
`,
  },
  'switch-off': {
    ask: prog`
// This part reads lights.
const lights = Number(require("fs").readFileSync(0, "utf8"));

console.log(lights & 8);
`,
    minus: prog`
// This part reads lights.
const lights = Number(require("fs").readFileSync(0, "utf8"));

console.log(lights - 8);
`,
    on: prog`
// This part reads lights.
const lights = Number(require("fs").readFileSync(0, "utf8"));

console.log(lights | 8);
`,
    turn: swap(solutions['switch-off'], ['& ~8', '^ 8']),
  },
  pack: {
    mirrored: prog`
// This part reads r, g and b.
const [r, g, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log((b << 16) | (g << 8) | r);
`,
    narrow: prog`
// This part reads r, g and b.
const [r, g, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log((r << 8) | (g << 4) | b);
`,
  },
}
export default slips
