import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

const slips: PackSlips = {
  'two-lines': {
    copied: prog`
print("I can code")
print("I can code")
`,
    replaced: prog`
print("This is my first program")
`,
  },
  board: {
    'one-line': prog`
print("Train 12951 Mumbai to Delhi Platform 3")
`,
    small: prog`
print("train 12951")
print("mumbai to delhi")
print("platform 3")
`,
  },
  'marks-table': {
    spaces: prog`
print("Name    Marks")
print("Asha    92")
print("Result: \"pass\"")
`,
    'no-quotes': prog`
print("Name\tMarks")
print("Asha\t92")
print("Result: pass")
`,
  },
  quiet: {
    'too-much': prog`
print("Marks saved")
# print("debug: step 2")
# print("Goodbye")
`,
    'inside-py': prog`
print("Marks saved")
print("# debug: step 2")
print("Goodbye")
`,
  },
  'fix-change': {
    'same-order': prog`
# This part reads paid, first and second.
paid, first, second = map(int, input().split())

print("Change:", (paid - first) + second)
`,
    one: prog`
# This part reads paid, first and second.
paid, first, second = map(int, input().split())

print("Change:", paid - first)
`,
  },
}
export default slips
