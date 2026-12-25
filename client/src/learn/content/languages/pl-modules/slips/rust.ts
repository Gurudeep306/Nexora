import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

const slips: PackSlips = {
  bulk: {
    plain: swap(right.bulk, ['if quantity >= 5 { amount - 10 } else { amount }', 'amount']),
    percent: swap(right.bulk, ['if quantity >= 5 { amount - 10 } else { amount }', 'if quantity >= 5 { amount * 9 / 10 } else { amount }']),
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['let amount = price * quantity;\n        if quantity >= 5 { amount - 10 } else { amount }', 'let price = if quantity >= 5 { price - 10 } else { price };\n        price * quantity']),
  },
  wallet: {
    fresh: swap(right.wallet, ['        *balance -= amount;\n        *balance\n', '        *balance - amount\n']),
    strict: swap(right.wallet, ['amount > *balance', 'amount >= *balance']),
    gone: swap(right.wallet, ['if amount > *balance {\n            return -1;\n        }\n        *balance -= amount;', '*balance -= amount;\n        if *balance < 0 {\n            return -1;\n        }']),
  },
  once: {
    neighbour: swap(right.once, ['use std::collections::HashSet;\n', ''], ['let mut loaded = HashSet::new();', 'let mut before = "";'], ['loaded.insert(name) {        // true when it was not there yet', 'name != before {'], ['            println!("keep {name}");\n        }\n', '            println!("keep {name}");\n        }\n        before = name;\n']),
    silent: swap(right.once, [' else {\n            println!("keep {name}");\n        }', '']),
    forgets: swap(right.once, ['let mut loaded = HashSet::new();', 'let loaded: HashSet<&str> = HashSet::new();'], ['loaded.insert(name)', '!loaded.contains(name)']),
    early: swap(right.once, ['        if loaded.insert(name)', '        loaded.insert(name);\n        if !loaded.contains(name)']),
  },
  pairs: {
    next: swap(right.pairs, ['pairs.iter().any(|&(user, used)| pairs.contains(&(used, user)))', 'pairs.windows(2).any(|w| w[0] == (w[1].1, w[1].0))']),
    round: swap(right.pairs, ['pairs.contains(&(used, user))', 'pairs.iter().any(|p| p.0 == used) && pairs.iter().any(|p| p.1 == user)']),
    half: swap(right.pairs, ['.any(|&(user, used)| pairs.contains(&(used, user)))', '.any(|&(_, used)| pairs.iter().any(|&(a, _)| a == used))']),
    last: swap(right.pairs, ['let circle = pairs.iter().any(|&(user, used)| pairs.contains(&(used, user)));', 'let mut circle = false;\n    for &(user, used) in &pairs {\n        for &(a, b) in &pairs {\n            circle = a == used && b == user;\n        }\n    }']),
  },
}
export default slips
