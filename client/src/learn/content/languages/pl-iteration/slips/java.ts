import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('int sum = 0', 'int sum = many'),
    'one-group': right.groups.replace('println(sum);', 'println(sum);\n            break;'),
    'runs-on': swap(right.groups, ['        while (it.hasNext', '        int sum = 0;\n        while (it.hasNext'], ['            int sum = 0;\n', '']),
    'no-empty': swap(right.groups, ['            System.out.println(sum)', '            if (many > 0) System.out.println(sum)']),
  },
  winners: {
    'worst-first': right.winners.replace('.reversed()', ''),
    'from-zero': right.winners.replace('(i + 1)', 'i'),
    'ties-turned': swap(right.winners, ['rows.sort(Comparator.comparing(Row::mark).reversed());', 'rows.sort(Comparator.comparing(Row::mark));\n        rows = rows.reversed();']),
    'marks-alone': swap(right.winners, ['        List<Row> rows = new ArrayList<>();\n        for (String name : names) rows.add(new Row(name, in.nextInt()));\n        rows.sort(Comparator.comparing(Row::mark).reversed());', '        List<Integer> marks = new ArrayList<>();\n        for (int i = 0; i < n; i++) marks.add(in.nextInt());\n        marks.sort(Comparator.reverseOrder());'], ['rows.get(i).name()', 'names.get(i)'], ['    record Row(String name, int mark) {}\n\n', '']),
  },
  sale: {
    'old-sum': right.sale.replace('fresh.stream().reduce', 'xs.stream().filter(p -> p >= 100).reduce'),
    'sale-first': right.sale.replace('.filter(p -> p >= 100).map(p -> p - 10)', '.map(p -> p - 10).filter(p -> p >= 100)'),
    'above-only': right.sale.replace('>= 100', '> 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('iterate(n + 1', 'iterate(n'),
    'k-tries': right.mirror.replace('                .filter(x -> mirror(x))\n                .limit(k)\n', '                .limit(k)\n                .filter(x -> mirror(x))\n'),
    'one-too-many': swap(right.mirror, ['.limit(k)', '.limit(k + 1)']),
    'ends-only': swap(right.mirror, ['s.equals(new StringBuilder(s).reverse().toString())', 's.charAt(0) == s.charAt(s.length() - 1)']),
  },
  turns: {
    'one-by-one': right.turns.replace('int y = second.getAsInt()', 'int y = x != 0 ? 0 : second.getAsInt()'),
    'stop-together': right.turns.replace('x == 0 && y == 0', 'x == 0 || y == 0'),
    'no-last-one': swap(right.turns, ['                x[0] = 0;\n', '                x[0] = 0;\n                return 0;\n']),
  },
}
export default slips
