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
      idiom: 'Two borders instead of one keep a pump from switching on and off all day.',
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
      idiom: 'Do the sum once, give it a name, then ask about it. That beats a chain of hours and minutes.',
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
