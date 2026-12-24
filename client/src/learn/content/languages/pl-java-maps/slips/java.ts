import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  translate: {
    nulls: swap(right.translate, ['map.getOrDefault(word, word)', 'map.get(word)']),
    skipped: swap(right.translate, ['System.out.println(map.getOrDefault(word, word));', 'if (map.containsKey(word)) System.out.println(map.get(word));']),
  },
  seats: {
    'all-count': swap(right.seats, ['    @Override\n    public boolean equals(Object o) {\n        return o instanceof Seat s && row == s.row && no == s.no;', '    public boolean equals(Seat s) {\n        return row == s.row && no == s.no;']),
    'row-only': swap(right.seats, [' && no == s.no', ''], ['Objects.hash(row, no)', 'Objects.hash(row)']),
  },
  spent: {
    'last-amount': swap(right.spent, ['total.merge(name, amount, Integer::sum)', 'total.put(name, amount)']),
    counted: swap(right.spent, ['total.merge(name, amount, Integer::sum)', 'total.merge(name, 1, Integer::sum)']),
    'hash-order': swap(right.spent, ['import java.util.TreeMap;', 'import java.util.HashMap;'], ['new TreeMap', 'new HashMap']),
  },
  'first-seen': {
    alphabet: swap(right['first-seen'], ['new LinkedHashMap', 'new TreeMap']),
    'always-one': swap(right['first-seen'], ['count.merge(word, 1, Integer::sum)', 'count.put(word, 1)']),
  },
  fare: {
    below: swap(right.fare, ['System.out.println(fares.floorEntry(km).getValue());', 'var e = fares.lowerEntry(km);\n            System.out.println(e == null ? 0 : e.getValue());']),
    'first-price': swap(right.fare, ['fares.floorEntry(km)', 'fares.firstEntry()']),
  },
}
export default slips
