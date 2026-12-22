import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

const slips: PackSlips = {
  bulk: {
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['let amount = price * quantity;\n        if quantity >= 5 { amount - 10 } else { amount }', 'let price = if quantity >= 5 { price - 10 } else { price };\n        price * quantity']),
  },
  wallet: {
    strict: swap(right.wallet, ['amount > *balance', 'amount >= *balance']),
    gone: swap(right.wallet, ['if amount > *balance {\n            return -1;\n        }\n        *balance -= amount;', '*balance -= amount;\n        if *balance < 0 {\n            return -1;\n        }']),
  },
  once: {
    forgets: swap(right.once, ['let mut loaded = HashSet::new();', 'let loaded: HashSet<&str> = HashSet::new();'], ['loaded.insert(name)', '!loaded.contains(name)']),
    early: swap(right.once, ['        if loaded.insert(name)', '        loaded.insert(name);\n        if !loaded.contains(name)']),
  },
  pairs: {
    half: swap(right.pairs, ['.any(|&(user, used)| pairs.contains(&(used, user)))', '.any(|&(_, used)| pairs.iter().any(|&(a, _)| a == used))']),
    last: swap(right.pairs, ['let circle = pairs.iter().any(|&(user, used)| pairs.contains(&(used, user)));', 'let mut circle = false;\n    for &(user, used) in &pairs {\n        for &(a, b) in &pairs {\n            circle = a == used && b == user;\n        }\n    }']),
  },
}
export default slips
