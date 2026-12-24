import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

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
    neighbour: swap(right.once, ['        for (int i = 0; i < count; i++) {', '        if (count > 0) {'], ['strcmp(loaded[i], name)', 'strcmp(loaded[count - 1], name)']),
    silent: swap(right.once, ['        if (known) {\n            printf("keep %s\\n", name);\n        } else {', '        if (!known) {']),
    forgets: swap(right.once, ['            strcpy(loaded[count], name);\n            count++;\n', '']),
    early: swap(right.once, ['        int known = 0;\n', '        strcpy(loaded[count], name);\n        count++;\n        int known = 0;\n'], ['            strcpy(loaded[count], name);\n            count++;\n', '']),
  },
  pairs: {
    next: swap(right.pairs, ['for (int i = 0; i < n; i++)', 'for (int i = 0; i + 1 < n; i++)'], ['for (int k = 0; k < n; k++)', 'for (int k = i + 1; k <= i + 1; k++)']),
    round: swap(right.pairs, ['        for (int k = 0; k < n; k++) {\n            if (strcmp(user[i], used[k]) == 0 && strcmp(used[i], user[k]) == 0) circle = 1;\n        }', '        int in = 0, out = 0;\n        for (int k = 0; k < n; k++) {\n            if (strcmp(user[i], used[k]) == 0) in = 1;\n            if (strcmp(used[i], user[k]) == 0) out = 1;\n        }\n        if (in && out) circle = 1;']),
    half: swap(right.pairs, [' && strcmp(used[i], user[k]) == 0', '']),
    last: swap(right.pairs, ['if (strcmp(user[i], used[k]) == 0 && strcmp(used[i], user[k]) == 0) circle = 1;', 'circle = strcmp(user[i], used[k]) == 0 && strcmp(used[i], user[k]) == 0;']),
  },
}
export default slips
