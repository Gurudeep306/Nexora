import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    'number-rows': {
      starter: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

// your code here
`,
      idiom: 'Text can repeat itself: `console.log(String(r).repeat(r))`.',
    },
    cross: {
      starter: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

// your code here
`,
      idiom: 'Counting from 0, the second diagonal is `r + c == n - 1`. Check a corner by hand and you know which.',
    },
    bars: {
      starter: prog`
// This part reads sold.
const sold = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`"*".repeat(books)` takes the place of the inner loop.',
    },
    calendar: {
      starter: prog`
// This part reads first and days.
const [first, days] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`" ".repeat(3 * (first - 1))` makes all the empty places at once.',
    },
  },
}
export default pack
