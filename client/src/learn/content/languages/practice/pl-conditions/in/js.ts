import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    pool: {
      starter: prog`
// This part reads hour.
const hour = Number(require("fs").readFileSync(0, "utf8"));

const open = false;   // change this
console.log(open ? "yes" : "no");
`,
      idiom: '`6 <= hour < 10` runs, but it is always true. Every end needs its own question.',
    },
    ride: {
      starter: prog`
// This part reads height, age and parent.
const [height, age, parent] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const may = false;   // change this
console.log(may ? "yes" : "no");
`,
      idiom: '`parent` alone would do as well: any number but 0 counts as true.',
    },
    sweets: {
      starter: prog`
// This part reads sweets and children.
const [sweets, children] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const fair = false;   // change this
console.log(fair ? "yes" : "no");
`,
      idiom: '`5 % 0` is `NaN` in JavaScript, which equals nothing. The guard says what you mean.',
    },
    meetings: {
      starter: prog`
// This part reads start1, end1, start2 and end2.
const [start1, end1, start2, end2] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const overlap = false;   // change this
console.log(overlap ? "yes" : "no");
`,
      idiom: 'This one line sits in every calendar app: each starts before the other ends.',
    },
  },
}
export default pack
