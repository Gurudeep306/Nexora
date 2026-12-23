import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    'number-rows': {
      starter: prog`
# This part reads n.
n = int(input())

# your code here
`,
      idiom: 'Text can repeat itself: `print(str(r) * r)`.',
    },
    cross: {
      starter: prog`
# This part reads n.
n = int(input())

# your code here
`,
      idiom: 'Counting from 0, the second diagonal is `r + c == n - 1`. Check a corner by hand and you know which.',
    },
    bars: {
      starter: prog`
# This part reads sold.
sold = [int(word) for word in input().split()]

# your code here
`,
      idiom: '`print(books, "*" * books)` takes the place of the inner loop.',
    },
    calendar: {
      starter: prog`
# This part reads first and days.
first, days = map(int, input().split())

# your code here
`,
      idiom: 'Python has the `calendar` module, which prints any month: `calendar.prmonth(2026, 7)`.',
    },
  },
}
export default pack
