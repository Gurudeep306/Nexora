import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    'digits-back': {
      starter: prog`
// This part reads n.
let n = Number(require("fs").readFileSync(0, "utf8"));

// your code here
`,
      idiom: '`do { … } while (n > 0);` tests at the end, so the two lines are written once.',
    },
    rain: {
      starter: prog`
// This part reads rain.
const rain = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`rain.filter((mm) => mm > 0).length` counts the wet days in one line.',
    },
    over: {
      starter: prog`
// This part reads balls.
const balls = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: 'A number that means something else, like -1 here, is called a sentinel. Test for it first.',
    },
    'runner-up': {
      starter: prog`
// This part reads scores.
const scores = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

// your code here
`,
      idiom: '`[...new Set(scores)].sort((a, b) => b - a)[1]` is the short way.',
    },
  },
}
export default pack
