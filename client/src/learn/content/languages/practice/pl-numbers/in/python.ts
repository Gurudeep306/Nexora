import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    clock: {
      starter: prog`
# This part reads hour and passed.
hour, passed = map(int, input().split())

# your code here
`,
      idiom: 'In Python `%` works backwards too: `(2 - 5) % 24` is 21, the hour five hours before 2.',
    },
    sale: {
      starter: prog`
# This part reads price and percent.
price, percent = map(float, input().split())

# your code here
`,
      idiom: 'Programs that handle real money use `Decimal`, because it loses nothing.',
    },
    speed: {
      starter: prog`
# This part reads km, hours and minutes.
km, hours, minutes = map(int, input().split())

# your code here
`,
      idiom: '`/` always gives a decimal in Python. Only `//` cuts.',
    },
    'night-train': {
      starter: prog`
# This part reads h1, m1, h2 and m2.
h1, m1, h2, m2 = map(int, input().split())

# your code here
`,
      idiom: 'In Python `%` is never below zero here, so adding 1440 first is not needed.',
    },
  },
}
export default pack
