import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    initials: {
      starter: prog`
# This part reads first and last.
first, last = input().split()

# your code here
`,
      idiom: '`first[0]` from the front, `first[-1]` from the end.',
    },
    seat: {
      starter: prog`
# This part reads row and seat.
row, seat = map(int, input().split())

# your code here
`,
      idiom: '`"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[row - 1]` finds it without any codes.',
    },
    'check-digit': {
      starter: prog`
# This part reads code.
code = input()

# your code here
`,
      idiom: '`sum(int(d) for d in code)` adds the digits of a code of any length.',
    },
    hidden: {
      starter: prog`
# This part reads code.
code = input()

# your code here
`,
      idiom: 'A slice takes several at once: `code[:2] + "***" + code[-2:]`.',
    },
  },
}
export default pack
