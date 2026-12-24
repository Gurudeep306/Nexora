import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    'digits-back': {
      starter: prog`
# This part reads n.
n = int(input())

# your code here
`,
      idiom: 'As text it is one loop: `for digit in reversed(str(n)): print(digit)`.',
    },
    rain: {
      starter: prog`
# This part reads rain.
rain = [int(word) for word in input().split()]

# your code here
`,
      idiom: '`sum(rain)` is the total, and `sum(mm > 0 for mm in rain)` counts the wet days.',
    },
    over: {
      starter: prog`
# This part reads balls.
balls = [int(word) for word in input().split()]

# your code here
`,
      idiom: '`balls.count(-1)` gives the wickets without a loop.',
    },
    'runner-up': {
      starter: prog`
# This part reads scores.
scores = [int(word) for word in input().split()]

# your code here
`,
      idiom: '`sorted(set(scores))[-2]` is the short way, once you know that there are two.',
    },
  },
}
export default pack
