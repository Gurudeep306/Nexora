import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  rangoli: {
    flat: prog`
print("*")
print("***")
print("*****")
print("***")
print("*")
`,
    half: prog`
print("  *")
print(" ***")
print("*****")
`,
  },
  'one-line': {
    one: swap(s['one-line'], ['" -> Mumbai", end=""', '" -> Mumbai"']),
    glued: swap(s['one-line'], ['" -> Mumbai"', '"->Mumbai"'], ['" -> Goa"', '"->Goa"']),
  },
  'clean-up': {
    test: swap(s['clean-up'], ['# print', 'print']),
    order: prog`
print("3. Nagpur")
# print("test 123")
print("1. Mumbai")
print("2. Nashik")
`,
  },
  program: {
    bare: swap(s.program, ['\\"Take an umbrella\\"', 'Take an umbrella'], ['\\"Go\\"', 'Go']),
    spaces: swap(s.program, ['"\\tprint', '"    print']),
  },
}
export default slips
