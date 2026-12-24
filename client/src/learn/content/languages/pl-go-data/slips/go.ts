import type { PackSlips } from '../../pack'
import { BT } from '../../prog'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  'find-lines': {
    'count-hits': swap(right['find-lines'], ['		n++\n		if strings.Contains(in.Text(), "go") {\n', '		if strings.Contains(in.Text(), "go") {\n			n++\n']),
    'from-zero': swap(right['find-lines'], ['		n++\n', ''], ['in.Text())\n		}\n', 'in.Text())\n		}\n		n++\n']),
  },
  rows: {
    silent: swap(right.rows, ['	w.Flush()\n', '']),
    'short-row': swap(right.rows, ['i%5 == 0', 'i%5 == 1']),
  },
  days: {
    thirty: swap(right.days, ['b.Sub(a).Hours() / 24', '(b.Year()-a.Year())*360 + (int(b.Month())-int(a.Month()))*30 + b.Day() - a.Day()']),
    hours: swap(right.days, [' / 24', '']),
  },
  scores: {
    capitals: swap(right.scores, [`string ${BT}json:"name"${BT}`, 'string'], [`int    ${BT}json:"points"${BT}`, 'int']),
    null: swap(right.scores, ['players := []player{}', 'var players []player']),
  },
  orders: {
    'one-record': swap(right.orders, ['	for in.Scan() {\n		o := order{Count: 1}\n', '	o := order{Count: 1}\n	for in.Scan() {\n']),
    'zero-count': swap(right.orders, ['o := order{Count: 1}', 'o := order{}']),
    'zero-is-one': swap(right.orders, ['		fmt.Println(o.Item', '		if o.Count == 0 {\n			o.Count = 1\n		}\n		fmt.Println(o.Item']),
  },
}
export default slips
