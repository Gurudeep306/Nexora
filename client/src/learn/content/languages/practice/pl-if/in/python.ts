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
      idiom: 'Two borders instead of one keep a pump from switching on and off all day.',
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
      idiom: 'Do the sum once, give it a name, then ask about it. That beats a chain of hours and minutes.',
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
