import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

const slips: PackSlips = {
  bulk: {
    plain: swap(right.bulk, ['    if quantity >= 5:\n        amount -= 10\n', '']),
    percent: swap(right.bulk, ['    if quantity >= 5:\n        amount -= 10\n', '    if quantity >= 5:\n        amount = amount * 9 // 10\n']),
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['amount = price * quantity\n    if quantity >= 5:\n        amount -= 10\n    return amount', 'if quantity >= 5:\n        price -= 10\n    return price * quantity']),
  },
  wallet: {
    fresh: swap(right.wallet, ['    global _balance\n', ''], ['    _balance -= amount\n    return _balance', '    return _balance - amount']),
    strict: swap(right.wallet, ['amount > _balance', 'amount >= _balance']),
    gone: swap(right.wallet, ['if amount > _balance:\n        return -1\n    _balance -= amount', '_balance -= amount\n    if _balance < 0:\n        return -1']),
  },
  once: {
    neighbour: swap(right.once, ['loaded = set()', 'before = ""'], ['if name in loaded:', 'if name == before:'], ['        loaded.add(name)\n', '    before = name\n']),
    silent: swap(right.once, ['        print("keep", name)', '        pass']),
    forgets: swap(right.once, ['        loaded.add(name)\n', '']),
    early: swap(right.once, ['    if name in', '    loaded.add(name)\n    if name in'], ['        loaded.add(name)\n', '']),
  },
  pairs: {
    next: swap(right.pairs, ['any((used, user) in pairs for user, used in pairs)', 'any(pairs[i] == pairs[i + 1][::-1] for i in range(len(pairs) - 1))']),
    round: swap(right.pairs, ['any((used, user) in pairs for user, used in pairs)', 'any(any(b == user for a, b in pairs) and any(a == used for a, b in pairs) for user, used in pairs)']),
    half: swap(right.pairs, ['any((used, user) in pairs for user, used in pairs)', 'any(used == a for user, used in pairs for a, b in pairs)']),
    last: swap(right.pairs, ['circle = any((used, user) in pairs for user, used in pairs)', 'circle = False\nfor user, used in pairs:\n    for a, b in pairs:\n        circle = a == used and b == user']),
  },
}
export default slips
