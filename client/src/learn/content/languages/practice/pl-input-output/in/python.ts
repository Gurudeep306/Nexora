import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    'price-tag': {
      starter: prog`
item = input()

# your code here
`,
      idiom: '`print(item, "costs", price, "rupees")` puts the spaces in by itself.',
    },
    date: {
      starter: prog`
# your code here
`,
      idiom: '`print(day, month, year, sep="/")` replaces the spaces between the values.',
    },
    plates: {
      starter: prog`
# your code here
`,
      idiom: '`:.2f` inside a gap does the rounding and keeps the zeros.',
    },
    tickets: {
      starter: prog`
# your code here
`,
      idiom: '`input()` always takes a whole line, so nothing is ever left behind.',
    },
  },
}
export default pack
