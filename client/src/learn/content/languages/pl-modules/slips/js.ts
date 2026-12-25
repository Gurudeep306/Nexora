import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

const slips: PackSlips = {
  bulk: {
    plain: swap(right.bulk, ['  if (quantity >= 5) amount -= 10\n', '']),
    percent: swap(right.bulk, ['  if (quantity >= 5) amount -= 10\n', '  if (quantity >= 5) amount = (amount * 9) / 10\n']),
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['let amount = price * quantity\n  if (quantity >= 5) amount -= 10\n  return amount', 'if (quantity >= 5) price -= 10\n  return price * quantity']),
  },
  wallet: {
    fresh: swap(right.wallet, ['let balance', 'const balance'], ['  balance -= amount\n  return balance\n', '  return balance - amount\n']),
    strict: swap(right.wallet, ['amount > balance', 'amount >= balance']),
    gone: swap(right.wallet, ['if (amount > balance) return -1\n  balance -= amount', 'balance -= amount\n  if (balance < 0) return -1']),
  },
  once: {
    neighbour: swap(right.once, ['const loaded = new Set()', "let before = ''"], ['loaded.has(name)', 'name === before'], ['    loaded.add(name)\n  }\n', '  }\n  before = name\n']),
    silent: swap(right.once, ["  if (loaded.has(name)) {\n    console.log('keep', name)\n  } else {", '  if (!loaded.has(name)) {']),
    forgets: swap(right.once, ['    loaded.add(name)\n', '']),
    early: swap(right.once, ['  if (loaded', '  loaded.add(name)\n  if (loaded'], ['    loaded.add(name)\n', '']),
  },
  pairs: {
    next: swap(right.pairs, ['pairs.some(([user, used]) => pairs.some(([a, b]) => a === used && b === user))', 'pairs.some(([user, used], i) => i > 0 && pairs[i - 1][0] === used && pairs[i - 1][1] === user)']),
    round: swap(right.pairs, ['pairs.some(([a, b]) => a === used && b === user)', 'pairs.some(([a]) => a === used) && pairs.some(([, b]) => b === user)']),
    half: swap(right.pairs, [' && b === user', '']),
    last: swap(right.pairs, ['const circle = pairs.some(([user, used]) => pairs.some(([a, b]) => a === used && b === user))', 'let circle = false\nfor (const [user, used] of pairs) {\n  for (const [a, b] of pairs) {\n    circle = a === used && b === user\n  }\n}']),
  },
}
export default slips
