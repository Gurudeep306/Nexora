import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  bus: {
    forgot: prog`
# This part reads people, off and on.
people, off, on = map(int, input().split())

print(people - off)
print(people + on)
`,
    turned: prog`
# This part reads people, off and on.
people, off, on = map(int, input().split())

people = people + on
print(people)
people = people - off
print(people)
`,
  },
  delivery: {
    once: swap(s.delivery, ['one + one', 'one + price']),
    late: swap(s.delivery, ['print(one)', 'print(price)'], ['one + one', 'one']),
  },
  six: {
    space: swap(s.six, ['"Before:\\t', '"Before: '], ['"After:\\t', '"After: ']),
    same: swap(s.six, ['runs = runs + 6\n', '']),
  },
  'last-two': {
    same: prog`
# This part reads a and b.
a, b = map(int, input().split())

print(a + b)
print(a + b)
print(a + b)
`,
    early: prog`
# This part reads a and b.
a, b = map(int, input().split())

a = b
b = a + b
print(b)
a = b
b = a + b
print(b)
a = b
b = a + b
print(b)
`,
  },
}
export default slips
