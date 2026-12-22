import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

const slips: PackSlips = {
  bulk: {
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['amount := price * quantity\n\tif quantity >= 5 {\n\t\tamount -= 10\n\t}\n\treturn amount', 'if quantity >= 5 {\n\t\tprice -= 10\n\t}\n\treturn price * quantity']),
  },
  wallet: {
    strict: swap(right.wallet, ['amount > balance', 'amount >= balance']),
    gone: swap(right.wallet, ['if amount > balance {\n\t\treturn -1\n\t}\n\tbalance -= amount', 'balance -= amount\n\tif balance < 0 {\n\t\treturn -1\n\t}']),
  },
  once: {
    forgets: swap(right.once, ['\t\t\tloaded[name] = true\n', '']),
    early: swap(right.once, ['\t\tif loaded[name]', '\t\tloaded[name] = true\n\t\tif loaded[name]'], ['\t\t\tloaded[name] = true\n', '']),
  },
  pairs: {
    half: swap(right.pairs, [' && a[1] == b[0]', '']),
    last: swap(right.pairs, ['answer = "circle"\n\t\t\t}', 'answer = "circle"\n\t\t\t} else {\n\t\t\t\tanswer = "fine"\n\t\t\t}']),
  },
}
export default slips
