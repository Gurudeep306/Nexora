import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  'price-tag': {
    'no-price': swap(s['price-tag'], ['price = input()\nprint(f"{item} costs {price} rupees")', 'print(f"{item} costs rupees")']),
    glued: swap(s['price-tag'], ['} costs {', '}costs{']),
  },
  date: {
    spaces: swap(s.date, ['}/{month}/{', '} / {month} / {']),
    american: swap(s.date, ['{day}/{month}', '{month}/{day}']),
  },
  plates: {
    one: swap(s.plates, ['price * plates', 'price']),
    digits: swap(s.plates, ['.2f', '.1f']),
  },
  tickets: {
    narrow: swap(s.tickets, ['Total:{tickets * price:7}', 'Total: {tickets * price}']),
    one: swap(s.tickets, ['tickets * price', 'price']),
  },
}
export default slips
