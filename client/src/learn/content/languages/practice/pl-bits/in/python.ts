import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    'both-free': {
      starter: prog`
# This part reads a and b.
a, b = map(int, input().split())

# your code here
`,
      idiom: "Python's sets use the same sign: `{1, 2} & {2, 3}` gives what is in both.",
    },
    press: {
      starter: prog`
# This part reads lamps.
lamps = int(input())

# your code here
`,
      idiom: '`lamps ^= 4` changes the variable in place. Two presses, and all is as before.',
    },
    boxes: {
      starter: prog`
# This part reads n and k.
n, k = map(int, input().split())

# your code here
`,
      idiom: '`divmod(n, 1 << k)` gives both at once.',
    },
    'red-blue': {
      starter: prog`
# This part reads colour.
colour = int(input())

# your code here
`,
      idiom: 'Colours are easier to read in hex: `f"{colour:06x}"`, and `0xFF` for 255.',
    },
  },
}
export default pack
