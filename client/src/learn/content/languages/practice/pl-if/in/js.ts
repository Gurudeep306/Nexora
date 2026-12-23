import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    pump: {
      starter: prog`
// This part reads level.
const level = Number(require("fs").readFileSync(0, "utf8"));

// your code here
`,
      idiom: 'Give the borders names: `const LOW = 20;` and `const HIGH = 90;`.',
    },
    month: {
      starter: prog`
// This part reads month.
const month = Number(require("fs").readFileSync(0, "utf8"));

// your code here
`,
      idiom: 'A `switch` can group them: `case 4: case 6: case 9: case 11:`.',
    },
    'last-bus': {
      starter: prog`
// This part reads hour and minute.
const [hour, minute] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: 'A `Date` counts in milliseconds, so there you would divide by 60000.',
    },
    'ride-home': {
      starter: prog`
// This part reads km.
const km = Number(require("fs").readFileSync(0, "utf8"));

// your code here
`,
      idiom: '`50 + 12 * Math.max(0, km - 4)` works out the taxi without an `if`.',
    },
  },
}
export default pack
