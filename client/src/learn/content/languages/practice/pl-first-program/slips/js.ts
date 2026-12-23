import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  rangoli: {
    flat: prog`
console.log("*");
console.log("***");
console.log("*****");
console.log("***");
console.log("*");
`,
    half: prog`
console.log("  *");
console.log(" ***");
console.log("*****");
`,
  },
  'one-line': {
    one: swap(s['one-line'], ['process.stdout.write(" -> Mumbai")', 'console.log(" -> Mumbai")']),
    glued: swap(s['one-line'], ['" -> Mumbai"', '"->Mumbai"'], ['" -> Goa"', '"->Goa"']),
  },
  'clean-up': {
    test: swap(s['clean-up'], ['// console', 'console']),
    order: prog`
console.log("3. Nagpur");
// console.log("test 123");
console.log("1. Mumbai");
console.log("2. Nashik");
`,
  },
  program: {
    bare: swap(s.program, ['\\"Take an umbrella\\"', 'Take an umbrella'], ['\\"Go\\"', 'Go']),
    spaces: swap(s.program, ['"\\tprint', '"    print']),
  },
}
export default slips
