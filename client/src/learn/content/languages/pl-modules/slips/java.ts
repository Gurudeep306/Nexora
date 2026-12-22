import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

const slips: PackSlips = {
  bulk: {
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['int amount = price * quantity;\n        if (quantity >= 5) amount -= 10;\n        return amount;', 'if (quantity >= 5) price -= 10;\n        return price * quantity;']),
  },
  wallet: {
    strict: swap(right.wallet, ['amount > balance', 'amount >= balance']),
    gone: swap(right.wallet, ['if (amount > balance) return -1;\n        balance -= amount;', 'balance -= amount;\n        if (balance < 0) return -1;']),
  },
  once: {
    forgets: swap(right.once, ['loaded.add(name)', '!loaded.contains(name)']),
    early: swap(right.once, ['            if (loaded.add(name))', '            loaded.add(name);\n            if (!loaded.contains(name))']),
  },
  pairs: {
    half: swap(right.pairs, [' && a[1].equals(b[0])', '']),
    last: swap(right.pairs, ['if (a[0].equals(b[1]) && a[1].equals(b[0])) circle = true;', 'circle = a[0].equals(b[1]) && a[1].equals(b[0]);']),
  },
}
export default slips
