import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    hills: {
      starter: prog`
# This part reads road.
road = [int(word) for word in input().split()]

hills = 0
# your code here
print(hills)
`,
      idiom: 'Python can chain comparisons: `road[i - 1] < road[i] > road[i + 1]`.',
    },
    'slot-in': {
      starter: prog`
# This part reads child and line.
child, *line = map(int, input().split())

# your code here
print(*line)
`,
      idiom: 'For a sorted list there is `bisect.insort(line, child)`: it finds the place and inserts.',
    },
    counter: {
      starter: prog`
# This part reads digits.
digits = [int(word) for word in input().split()]

# your code here
print(*digits)
`,
      idiom: 'Position -1 is the last item in Python. Without `i >= 0`, the walk would go round and never complain.',
    },
    'fair-cut': {
      starter: prog`
# This part reads pieces.
pieces = [int(word) for word in input().split()]

cut = 0  # your code here
print(cut if cut > 0 else "none")
`,
      idiom: '`for count, piece in enumerate(pieces, 1):` counts from 1, so `cut = count` needs no `+ 1`.',
    },
  },
}
export default pack
