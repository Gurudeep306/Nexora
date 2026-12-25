import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    clock: {
      starter: prog`
// This part reads hour and passed.
const [hour, passed] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`% 24` for hours, `% 7` for weekdays, `% 60` for minutes: anything that goes round.',
    },
    sale: {
      starter: prog`
// This part reads price and percent.
const [price, percent] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`toFixed` gives a text, ready to print. Do all sums before it.',
    },
    speed: {
      starter: prog`
// This part reads km, hours and minutes.
const [km, hours, minutes] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: 'Every number in JavaScript can hold a fraction, so `/` never cuts.',
    },
    'night-train': {
      starter: prog`
// This part reads h1, m1, h2 and m2.
const [h1, m1, h2, m2] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`/` leaves a fraction, so whole hours need `Math.floor` or `Math.trunc`.',
    },
  },
}
export default pack
