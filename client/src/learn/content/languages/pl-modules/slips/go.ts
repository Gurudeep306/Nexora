import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

const slips: PackSlips = {
  bulk: {
    plain: swap(right.bulk, ['\tif quantity >= 5 {\n\t\tamount -= 10\n\t}\n', '']),
    percent: swap(right.bulk, ['\tif quantity >= 5 {\n\t\tamount -= 10\n\t}\n', '\tif quantity >= 5 {\n\t\tamount = amount * 9 / 10\n\t}\n']),
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['amount := price * quantity\n\tif quantity >= 5 {\n\t\tamount -= 10\n\t}\n\treturn amount', 'if quantity >= 5 {\n\t\tprice -= 10\n\t}\n\treturn price * quantity']),
  },
  wallet: {
    fresh: swap(right.wallet, ['\tbalance -= amount\n\treturn balance\n', '\treturn balance - amount\n']),
    strict: swap(right.wallet, ['amount > balance', 'amount >= balance']),
    gone: swap(right.wallet, ['if amount > balance {\n\t\treturn -1\n\t}\n\tbalance -= amount', 'balance -= amount\n\tif balance < 0 {\n\t\treturn -1\n\t}']),
  },
  once: {
    neighbour: swap(right.once, ['\tloaded := map[string]bool{}\n', '\tbefore := ""\n'], ['if loaded[name] {', 'if name == before {'], ['\t\t\tloaded[name] = true\n\t\t}\n', '\t\t}\n\t\tbefore = name\n']),
    silent: swap(right.once, ['\t\tif loaded[name] {\n\t\t\tfmt.Println("keep", name)\n\t\t} else {', '\t\tif !loaded[name] {']),
    forgets: swap(right.once, ['\t\t\tloaded[name] = true\n', '']),
    early: swap(right.once, ['\t\tif loaded[name]', '\t\tloaded[name] = true\n\t\tif loaded[name]'], ['\t\t\tloaded[name] = true\n', '']),
  },
  pairs: {
    next: swap(right.pairs, ['\tfor _, a := range pairs {\n\t\tfor _, b := range pairs {\n\t\t\tif a[0] == b[1] && a[1] == b[0] {\n\t\t\t\tanswer = "circle"\n\t\t\t}\n\t\t}\n\t}', '\tfor i := 1; i < len(pairs); i++ {\n\t\ta, b := pairs[i-1], pairs[i]\n\t\tif a[0] == b[1] && a[1] == b[0] {\n\t\t\tanswer = "circle"\n\t\t}\n\t}']),
    round: swap(right.pairs, ['\t\tfor _, b := range pairs {\n\t\t\tif a[0] == b[1] && a[1] == b[0] {\n\t\t\t\tanswer = "circle"\n\t\t\t}\n\t\t}', '\t\tin, out := false, false\n\t\tfor _, b := range pairs {\n\t\t\tin = in || a[0] == b[1]\n\t\t\tout = out || a[1] == b[0]\n\t\t}\n\t\tif in && out {\n\t\t\tanswer = "circle"\n\t\t}']),
    half: swap(right.pairs, [' && a[1] == b[0]', '']),
    last: swap(right.pairs, ['answer = "circle"\n\t\t\t}', 'answer = "circle"\n\t\t\t} else {\n\t\t\t\tanswer = "fine"\n\t\t\t}']),
  },
}
export default slips
