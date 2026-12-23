import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const SEARCH = '        while (at < size && strcmp(sold[at].name, item) != 0) at++;\n'
const slips: PackSlips = {
  sum: {
    'one-each': swap(s.sum, ['pieces * price', 'price']),
    pieces: swap(s.sum, ['int total = 0;', 'int total = 0, count = 0;'], ['        total +=', '        count += pieces;\n        total +='], ['", n, total', '", count, total']),
  },
  biggest: {
    price: swap(s.biggest, ['if (money > best)', 'if (price > best)'], ['best = money', 'best = price']),
    last: swap(s.biggest, ['money > best', 'money >= best']),
  },
  items: {
    overwritten: swap(s.items, ['sold[at].money += money', 'sold[at].money = money']),
    'every-line': swap(s.items, [SEARCH, '        at = size;\n']),
    alphabet: swap(s.items, ['    for (int i = 0; i < size; i++) {\n', `    for (int i = 0; i < size; i++) {
        for (int j = i + 1; j < size; j++) {
            if (strcmp(sold[j].name, sold[i].name) < 0) {
                struct sold old = sold[i];
                sold[i] = sold[j];
                sold[j] = old;
            }
        }
`]),
  },
  top: {
    smallest: swap(s.top, ['.money < one.money', '.money > one.money']),
    all: swap(s.top, [' && i < 3', '']),
    turned: swap(s.top, ['.money < one.money', '.money <= one.money']),
  },
  seats: {
    apart: swap(s.seats, ['            else free = 0;\n', '']),
    'from-zero': swap(s.seats, [String.raw`printf("%d\n", r)`, String.raw`printf("%d\n", r - 1)`]),
  },
  both: {
    repeated: swap(s.both, ['        if (i > 0 && strcmp(first[i], first[i - 1]) == 0) continue;\n', '']),
    unsorted: swap(s.both, ['    qsort(first, n, sizeof first[0], by_name);\n', ''], ['if (i > 0 && strcmp(first[i], first[i - 1]) == 0) continue;', 'if (has(first, i, first[i])) continue;'], ['int by_name(const void *a, const void *b) { return strcmp(a, b); }\n\n', '']),
  },
}
export default slips
