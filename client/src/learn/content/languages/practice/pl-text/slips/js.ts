import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  initials: {
    names: swap(s.initials, ['${first[0]}. ${last[0]}', '${first}. ${last}']),
    second: swap(s.initials, ['${first[0]}. ${last[0]}', '${first[1]}. ${last[1]}']),
  },
  seat: {
    'one-on': swap(s.seat, ['+ row - 1', '+ row']),
    number: swap(s.seat, ['String.fromCharCode("A".charCodeAt(0) + row - 1)', '"A".charCodeAt(0) + row - 1']),
  },
  'check-digit': {
    codes: swap(s['check-digit'], ['Number(code[0]) + Number(code[1]) + Number(code[2])', 'code.charCodeAt(0) + code.charCodeAt(1) + code.charCodeAt(2)']),
    whole: swap(s['check-digit'], ['sum % 10', 'sum']),
  },
  hidden: {
    next: swap(s.hidden, ['${code[n - 2]}${code[n - 1]}', '${code[2]}${code[3]}'], ['const n = code.length;\n', '']),
    turned: swap(s.hidden, ['${code[n - 2]}${code[n - 1]}', '${code[n - 1]}${code[n - 2]}']),
  },
}
export default slips
