import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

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
    forgets: swap(right.once, ['            strcpy(loaded[count], name);\n            count++;\n', '']),
    early: swap(right.once, ['        int known = 0;\n', '        strcpy(loaded[count], name);\n        count++;\n        int known = 0;\n'], ['            strcpy(loaded[count], name);\n            count++;\n', '']),
  },
  pairs: {
    half: swap(right.pairs, [' && strcmp(used[i], user[k]) == 0', '']),
    last: swap(right.pairs, ['if (strcmp(user[i], used[k]) == 0 && strcmp(used[i], user[k]) == 0) circle = 1;', 'circle = strcmp(user[i], used[k]) == 0 && strcmp(used[i], user[k]) == 0;']),
  },
}
export default slips
