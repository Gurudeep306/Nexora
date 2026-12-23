import { BT, prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    bus: {
      starter: prog`
// This part reads people, off and on.
let [people, off, on] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`people -= off;` is shorter. And `let` is right here: a `const` could not change.',
    },
    delivery: {
      starter: prog`
// This part reads price.
const price = Number(require("fs").readFileSync(0, "utf8"));

// your code here
`,
      idiom: '`const` for everything that never changes, `one` too. Capitals are kept for fixed facts like the 40.',
    },
    six: {
      starter: prog`
// This part reads runs and wickets.
let [runs, wickets] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(${BT}Score: ${'$'}{runs}/${'$'}{wickets}${BT});
`,
      idiom: '`runs += 6;` is the short form that everyone writes.',
    },
    'last-two': {
      starter: prog`
// This part reads a and b.
let [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`[a, b] = [b, a + b];` changes both at once, so nothing has to be kept aside.',
    },
  },
}
export default pack
