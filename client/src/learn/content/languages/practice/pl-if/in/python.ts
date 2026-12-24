import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    pump: {
      starter: prog`
# This part reads level.
level = int(input())

# your code here
`,
      idiom: 'Constants get names in capitals, at the top of the file: `LOW = 20`.',
    },
    month: {
      starter: prog`
# This part reads month.
month = int(input())

# your code here
`,
      idiom: 'Shorter: `month in (4, 6, 9, 11)`. Or `match` with `case 4 | 6 | 9 | 11:`.',
    },
    'last-bus': {
      starter: prog`
# This part reads hour and minute.
hour, minute = map(int, input().split())

# your code here
`,
      idiom: 'Python can do the sum: take one `datetime` from another and you get a `timedelta`.',
    },
    'ride-home': {
      starter: prog`
# This part reads km.
km = int(input())

# your code here
`,
      idiom: '`50 + 12 * max(0, km - 4)` works out the taxi without an `if`.',
    },
  },
}
export default pack
