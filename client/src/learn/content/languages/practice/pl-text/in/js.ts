import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    initials: {
      starter: prog`
// This part reads first and last.
const words = require("fs").readFileSync(0, "utf8").trim().split(/\s+/);
const first = words[0];
const last = words[1];

// your code here
`,
      idiom: '`first.at(-1)` counts from the end: the last letter.',
    },
    seat: {
      starter: prog`
// This part reads row and seat.
const [row, seat] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[row - 1]` finds it without any codes.',
    },
    'check-digit': {
      starter: prog`
// This part reads code.
const code = require("fs").readFileSync(0, "utf8").trim();

// your code here
`,
      idiom: 'Without `Number`, `+` would join the digits to a text again.',
    },
    hidden: {
      starter: prog`
// This part reads code.
const code = require("fs").readFileSync(0, "utf8").trim();

// your code here
`,
      idiom: '`slice` counts from the end by itself: `code.slice(0, 2) + "***" + code.slice(-2)`.',
    },
  },
}
export default pack
