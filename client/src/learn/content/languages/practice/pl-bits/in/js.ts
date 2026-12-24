import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    'both-free': {
      starter: prog`
// This part reads a and b.
const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`&` works on bits, `&&` on true and false. JavaScript takes both here, so look twice.',
    },
    press: {
      starter: prog`
// This part reads lamps.
const lamps = Number(require("fs").readFileSync(0, "utf8"));

// your code here
`,
      idiom: '`lamps ^= 4;` changes the variable in place. Two presses, and all is as before.',
    },
    boxes: {
      starter: prog`
// This part reads n and k.
const [n, k] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`n >> k` cuts by itself, so it needs no `Math.floor`. It works for numbers below 2147483648.',
    },
    'red-blue': {
      starter: prog`
// This part reads colour.
const colour = Number(require("fs").readFileSync(0, "utf8"));

// your code here
`,
      idiom: 'Colours are easier to read in hex: `colour.toString(16)`, and `0xff` for 255.',
    },
  },
}
export default pack
