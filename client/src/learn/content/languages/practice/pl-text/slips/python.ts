import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  initials: {
    names: swap(s.initials, ['{first[0]}. {last[0]}', '{first}. {last}']),
    second: swap(s.initials, ['{first[0]}. {last[0]}', '{first[1]}. {last[1]}']),
  },
  seat: {
    'one-on': swap(s.seat, ['+ row - 1', '+ row']),
    number: swap(s.seat, ['chr(ord("A") + row - 1)', 'ord("A") + row - 1']),
  },
  'check-digit': {
    codes: swap(s['check-digit'], ['int(code[0]) + int(code[1]) + int(code[2])', 'ord(code[0]) + ord(code[1]) + ord(code[2])']),
    whole: swap(s['check-digit'], ['total % 10', 'total']),
  },
  hidden: {
    next: swap(s.hidden, ['{code[-2]}{code[-1]}', '{code[2]}{code[3]}']),
    turned: swap(s.hidden, ['{code[-2]}{code[-1]}', '{code[-1]}{code[-2]}']),
  },
}
export default slips
