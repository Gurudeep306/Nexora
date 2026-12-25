import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    bus: {
      starter: prog`
# This part reads people, off and on.
people, off, on = map(int, input().split())

# your code here
`,
      idiom: '`people -= off` and `people += on` say the same with less typing.',
    },
    delivery: {
      starter: prog`
# This part reads price.
price = int(input())

# your code here
`,
      idiom: 'Python does not lock a name. Capitals tell everyone: please do not change this.',
    },
    six: {
      starter: prog`
# This part reads runs and wickets.
runs, wickets = map(int, input().split())

print(f"Score: {runs}/{wickets}")
`,
      idiom: '`runs += 6` is the short form that everyone writes.',
    },
    'last-two': {
      starter: prog`
# This part reads a and b.
a, b = map(int, input().split())

# your code here
`,
      idiom: '`a, b = b, a + b` changes both at once, so nothing has to be kept aside.',
    },
  },
}
export default pack
