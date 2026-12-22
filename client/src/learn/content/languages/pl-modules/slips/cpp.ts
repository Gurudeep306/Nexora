import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

const slips: PackSlips = {
  bulk: {
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['int amount = price * quantity;\n    if (quantity >= 5) amount -= 10;\n    return amount;', 'if (quantity >= 5) price -= 10;\n    return price * quantity;']),
  },
  wallet: {
    strict: swap(right.wallet, ['amount > balance', 'amount >= balance']),
    gone: swap(right.wallet, ['if (amount > balance) return -1;\n    balance -= amount;', 'balance -= amount;\n    if (balance < 0) return -1;']),
  },
  once: {
    forgets: swap(right.once, ['            loaded.insert(name);\n', '']),
    early: swap(right.once, ['        if (loaded', '        loaded.insert(name);\n        if (loaded'], ['\\n";\n            loaded.insert(name);\n', '\\n";\n']),
  },
  pairs: {
    half: swap(right.pairs, [' && a.second == b.first', '']),
    last: swap(right.pairs, ['if (a.first == b.second && a.second == b.first) circle = true;', 'circle = a.first == b.second && a.second == b.first;']),
  },
}
export default slips
