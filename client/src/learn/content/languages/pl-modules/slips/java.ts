import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

const slips: PackSlips = {
  bulk: {
    plain: swap(right.bulk, ['        if (quantity >= 5) amount -= 10;\n', '']),
    percent: swap(right.bulk, ['        if (quantity >= 5) amount -= 10;\n', '        if (quantity >= 5) amount = amount * 9 / 10;\n']),
    strict: swap(right.bulk, ['>= 5', '> 5']),
    each: swap(right.bulk, ['int amount = price * quantity;\n        if (quantity >= 5) amount -= 10;\n        return amount;', 'if (quantity >= 5) price -= 10;\n        return price * quantity;']),
  },
  wallet: {
    fresh: swap(right.wallet, ['        balance -= amount;\n        return balance;', '        return balance - amount;']),
    strict: swap(right.wallet, ['amount > balance', 'amount >= balance']),
    gone: swap(right.wallet, ['if (amount > balance) return -1;\n        balance -= amount;', 'balance -= amount;\n        if (balance < 0) return -1;']),
  },
  once: {
    neighbour: swap(right.once, ['import java.util.HashSet;\n', ''], ['import java.util.Set;\n', ''], ['        Set<String> loaded = new HashSet<>();\n', '        String before = "";\n'], ['loaded.add(name)) {        // true when it was not there yet', '!name.equals(before)) {'], ['                System.out.println("keep " + name);\n            }\n', '                System.out.println("keep " + name);\n            }\n            before = name;\n']),
    silent: swap(right.once, [' else {\n                System.out.println("keep " + name);\n            }', '']),
    forgets: swap(right.once, ['loaded.add(name)', '!loaded.contains(name)']),
    early: swap(right.once, ['            if (loaded.add(name))', '            loaded.add(name);\n            if (!loaded.contains(name))']),
  },
  pairs: {
    next: swap(right.pairs, ['        for (String[] a : pairs) {\n            for (String[] b : pairs) {\n                if (a[0].equals(b[1]) && a[1].equals(b[0])) circle = true;\n            }\n        }', '        for (int i = 1; i < pairs.size(); i++) {\n            String[] a = pairs.get(i - 1);\n            String[] b = pairs.get(i);\n            if (a[0].equals(b[1]) && a[1].equals(b[0])) circle = true;\n        }']),
    round: swap(right.pairs, ['            for (String[] b : pairs) {\n                if (a[0].equals(b[1]) && a[1].equals(b[0])) circle = true;\n            }', '            boolean there = false;\n            boolean back = false;\n            for (String[] b : pairs) {\n                if (a[0].equals(b[1])) there = true;\n                if (a[1].equals(b[0])) back = true;\n            }\n            if (there && back) circle = true;']),
    half: swap(right.pairs, [' && a[1].equals(b[0])', '']),
    last: swap(right.pairs, ['if (a[0].equals(b[1]) && a[1].equals(b[0])) circle = true;', 'circle = a[0].equals(b[1]) && a[1].equals(b[0]);']),
  },
}
export default slips
