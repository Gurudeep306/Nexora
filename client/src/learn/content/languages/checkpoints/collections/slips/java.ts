import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  sum: {
    'one-each': swap(s.sum, ['pieces * price', 'price']),
    pieces: swap(s.sum, ['int total = 0;\n', 'int total = 0;\n        int count = 0;\n'], ['            total +=', '            count += pieces;\n            total +='], ['println(n +', 'println(count +']),
  },
  biggest: {
    price: swap(s.biggest, ['if (money > best)', 'if (price > best)'], ['best = money', 'best = price']),
    last: swap(s.biggest, ['money > best', 'money >= best']),
  },
  items: {
    overwritten: swap(s.items, ['sold.getOrDefault(item, 0) + money', 'money']),
    'every-line': swap(s.items, ['import java.util.LinkedHashMap;\nimport java.util.Map;\n', 'import java.util.ArrayList;\nimport java.util.List;\n'], ['Map<String, Integer> sold = new LinkedHashMap<>()', 'List<String> sold = new ArrayList<>()'], ['sold.put(item, sold.getOrDefault(item, 0) + money)', 'sold.add(item + " " + money)'], ['sold.keySet()', 'sold'], ['name + " " + sold.get(name)', 'name']),
    alphabet: swap(s.items, ['import java.util.LinkedHashMap;\nimport java.util.Map;\nimport java.util.Scanner;\n', 'import java.util.Map;\nimport java.util.Scanner;\nimport java.util.TreeMap;\n'], ['new LinkedHashMap', 'new TreeMap']),
  },
  top: {
    smallest: swap(s.top, ['sold.get(b) - sold.get(a)', 'sold.get(a) - sold.get(b)']),
    all: swap(s.top, [' && i < 3', '']),
    turned: swap(s.top, ['sold.get(b) - sold.get(a));\n', 'sold.get(a) - sold.get(b));\n        java.util.Collections.reverse(names);\n']),
  },
  seats: {
    apart: swap(s.seats, ['row.contains(".".repeat(k))', 'row.replace("#", "").length() >= k']),
    'from-zero': swap(s.seats, ['println(r)', 'println(r - 1)']),
  },
  both: {
    repeated: swap(s.both, ['new TreeSet<>(first)', 'first.stream().sorted().toList()'], ['import java.util.TreeSet;\n', '']),
    unsorted: swap(s.both, ['new TreeSet<>(first)', 'new LinkedHashSet<>(first)'], ['import java.util.TreeSet;\n', ''], ['import java.util.List;\n', 'import java.util.LinkedHashSet;\nimport java.util.List;\n']),
  },
}
export default slips
