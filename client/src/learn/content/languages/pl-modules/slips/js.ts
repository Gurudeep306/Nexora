import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

const slips: PackSlips = {
  bulk: {
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['let amount = price * quantity\n  if (quantity >= 5) amount -= 10\n  return amount', 'if (quantity >= 5) price -= 10\n  return price * quantity']),
  },
  wallet: {
    strict: swap(right.wallet, ['amount > balance', 'amount >= balance']),
    gone: swap(right.wallet, ['if (amount > balance) return -1\n  balance -= amount', 'balance -= amount\n  if (balance < 0) return -1']),
  },
  once: {
    forgets: swap(right.once, ['    loaded.add(name)\n', '']),
    early: swap(right.once, ['  if (loaded', '  loaded.add(name)\n  if (loaded'], ['    loaded.add(name)\n', '']),
  },
  pairs: {
    half: swap(right.pairs, [' && b === user', '']),
    last: swap(right.pairs, ['const circle = pairs.some(([user, used]) => pairs.some(([a, b]) => a === used && b === user))', 'let circle = false\nfor (const [user, used] of pairs) {\n  for (const [a, b] of pairs) {\n    circle = a === used && b === user\n  }\n}']),
  },
}
export default slips
