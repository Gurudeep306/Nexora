import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  'price-tag': {
    'no-price': swap(s['price-tag'], ['const price = lines[1];\nconsole.log(`${item} costs ${price} rupees`);', 'console.log(`${item} costs rupees`);']),
    glued: swap(s['price-tag'], ['} costs $', '}costs$']),
  },
  date: {
    spaces: swap(s.date, ['}/${month}/$', '} / ${month} / $']),
    american: swap(s.date, ['${day}/${month}', '${month}/${day}']),
  },
  plates: {
    one: swap(s.plates, ['price * plates', 'price']),
    digits: swap(s.plates, ['toFixed(2)', 'toFixed(1)']),
  },
  tickets: {
    narrow: swap(s.tickets, ['"Total:" + String(tickets * price).padStart(7)', '"Total: " + tickets * price']),
    one: swap(s.tickets, ['String(tickets * price)', 'String(price)']),
  },
}
export default slips
