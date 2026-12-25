import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    hills: {
      starter: prog`
// This part reads road.
const road = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let hills = 0;
// your code here
console.log(hills);
`,
      idiom: 'Past the end JavaScript gives `undefined`, and every comparison with it is false. Clear bounds are better than that luck.',
    },
    'slot-in': {
      starter: prog`
// This part reads child and line.
const [child, ...line] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
console.log(line.join(" "));
`,
      idiom: '`splice(at, 0, x)`: at this position, remove nothing, insert x. With a 1 in the middle it would replace.',
    },
    counter: {
      starter: prog`
// This part reads digits.
const digits = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
console.log(digits.join(" "));
`,
      idiom: '`unshift` adds at the front, `push` at the end.',
    },
    'fair-cut': {
      starter: prog`
// This part reads pieces.
const pieces = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const cut = 0;    // your code here
console.log(cut > 0 ? cut : "none");
`,
      idiom: '`pieces.reduce((sum, piece) => sum + piece, 0)` is the total in one line.',
    },
  },
}
export default pack
