import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    pool: {
      starter: prog`
# This part reads hour.
hour = int(input())

open = False   # change this
print("yes" if open else "no")
`,
      idiom: 'Python can chain: `6 <= hour < 10 or 16 <= hour < 20`.',
    },
    ride: {
      starter: prog`
# This part reads height, age and parent.
height, age, parent = map(int, input().split())

may = False   # change this
print("yes" if may else "no")
`,
      idiom: 'Written out it reads like the rule: `age >= 4 and (height >= 120 or parent == 1)`.',
    },
    sweets: {
      starter: prog`
# This part reads sweets and children.
sweets, children = map(int, input().split())

fair = False   # change this
print("yes" if fair else "no")
`,
      idiom: 'Without the guard Python stops with a `ZeroDivisionError`.',
    },
    meetings: {
      starter: prog`
# This part reads start1, end1, start2 and end2.
start1, end1, start2, end2 = map(int, input().split())

overlap = False   # change this
print("yes" if overlap else "no")
`,
      idiom: 'This one line sits in every calendar app: each starts before the other ends.',
    },
  },
}
export default pack
