import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

const slips: PackSlips = {
  bulk: {
    plain: swap(right.bulk, ['    if (quantity >= 5) amount -= 10;\n', '']),
    percent: swap(right.bulk, ['    if (quantity >= 5) amount -= 10;\n', '    if (quantity >= 5) amount = amount * 9 / 10;\n']),
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['int amount = price * quantity;\n    if (quantity >= 5) amount -= 10;\n    return amount;', 'if (quantity >= 5) price -= 10;\n    return price * quantity;']),
  },
  wallet: {
    fresh: swap(right.wallet, ['    balance -= amount;\n    return balance;', '    return balance - amount;']),
    strict: swap(right.wallet, ['amount > balance', 'amount >= balance']),
    gone: swap(right.wallet, ['if (amount > balance) return -1;\n    balance -= amount;', 'balance -= amount;\n    if (balance < 0) return -1;']),
  },
  once: {
    neighbour: swap(right.once, ['    std::set<std::string> loaded;\n', '    std::string before;\n'], ['#include <set>\n', ''], ['loaded.contains(name)', 'name == before'], ['            loaded.insert(name);\n        }\n', '        }\n        before = name;\n']),
    silent: swap(right.once, ['        if (loaded.contains(name)) {\n            std::cout << "keep " << name << "\\n";\n        } else {', '        if (!loaded.contains(name)) {']),
    forgets: swap(right.once, ['            loaded.insert(name);\n', '']),
    early: swap(right.once, ['        if (loaded', '        loaded.insert(name);\n        if (loaded'], ['\\n";\n            loaded.insert(name);\n', '\\n";\n']),
  },
  pairs: {
    next: swap(right.pairs, ['    for (const auto& a : pairs) {\n        for (const auto& b : pairs) {\n            if (a.first == b.second && a.second == b.first) circle = true;\n        }\n    }', '    for (std::size_t i = 1; i < pairs.size(); i++) {\n        if (pairs[i].first == pairs[i - 1].second && pairs[i].second == pairs[i - 1].first) circle = true;\n    }']),
    round: swap(right.pairs, ['        for (const auto& b : pairs) {\n            if (a.first == b.second && a.second == b.first) circle = true;\n        }', '        bool in = false, out = false;\n        for (const auto& b : pairs) {\n            if (a.first == b.second) in = true;\n            if (a.second == b.first) out = true;\n        }\n        if (in && out) circle = true;']),
    half: swap(right.pairs, [' && a.second == b.first', '']),
    last: swap(right.pairs, ['if (a.first == b.second && a.second == b.first) circle = true;', 'circle = a.first == b.second && a.second == b.first;']),
  },
}
export default slips
