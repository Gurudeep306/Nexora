import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

const slips: PackSlips = {
  total: {
    count: swap(right.total, ['sum += amount;', 'sum++;']),
    last: swap(right.total, ['sum += amount;', 'sum = amount;']),
  },
  refuse: {
    counted: swap(right.refuse, ['amount);\n                continue;\n', 'amount);\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['amounts.remove(amounts.size() - 1)', 'amounts.remove(0)']),
    all: swap(right.undo, ['if (!amounts.isEmpty()) amounts.remove(amounts.size() - 1);', 'amounts.clear();']),
  },
  groups: {
    rows: swap(right.groups, ['        byCategory(names, amounts).forEach((category, sum) -> System.out.println(category + " " + sum));', '        for (int i = 0; i < names.size(); i++) System.out.println(names.get(i) + " " + amounts.get(i));']),
    newest: swap(right.groups, ['sums.merge(names.get(i), amounts.get(i), Integer::sum)', 'sums.put(names.get(i), amounts.get(i))']),
  },
  order: {
    small: swap(right.order, ['b.getValue() - a.getValue()', 'a.getValue() - b.getValue()']),
    equal: swap(right.order, ['        ranked.sort(', '        Collections.reverse(ranked);\n        ranked.sort(']),
  },
  limits: {
    at: swap(right.limits, ['limits.getOrDefault(entry.getKey(), entry.getValue())', 'limits.getOrDefault(entry.getKey(), entry.getValue() + 1)'], ['over > 0', 'over >= 0']),
    first: swap(right.limits, ['limits.put(name, amount)', 'limits.putIfAbsent(name, amount)']),
  },
  count: {
    spaces: swap(right.count, ['new StringTokenizer(line).countTokens()', 'line.split(" ").length']),
    empty: swap(right.count, ['            lines++;', '            if (line.isEmpty()) continue;\n            lines++;']),
  },
  clean: {
    case: swap(right.clean, ['word.toLowerCase().replaceAll("[^a-z]", "")', 'word.replaceAll("[^a-zA-Z]", "")']),
    dash: swap(right.clean, ['if (!clean(word).isEmpty()) ', '']),
  },
  top: {
    reverse: swap(right.top, ['        names.sort(', '        Collections.reverse(names);\n        names.sort(']),
    all: swap(right.top, ['names.subList(0, Math.min(TOP, names.size()))', 'names']),
  },
  ignore: {
    late: swap(right.ignore, ['        names.removeAll(ignored);\n', ''], ['        return names.subList(0, Math.min(TOP, names.size()));', '        List<String> best = new ArrayList<>(names.subList(0, Math.min(TOP, names.size())));\n        best.removeAll(ignored);\n        return best;']),
    gone: swap(right.ignore, ['                words++;', '                if (ignored.contains(word)) continue;\n                words++;']),
    titled: swap(right.ignore, ['        while (in.hasNextLine())', '        lines++;\n        for (String word : ignored) {\n            words++;\n            counts.merge(word, 1, Integer::sum);\n        }\n        while (in.hasNextLine())']),
  },
  where: {
    twice: swap(right.where, ['Map<String, Set<Integer>>', 'Map<String, List<Integer>>'], ['new LinkedHashSet<>()', 'new ArrayList<>()']),
    zero: swap(right.where, ['.add(lines)', '.add(lines - 1)']),
  },
  lengths: {
    different: swap(right.lengths, ['                lengths.merge', '                if (counts.get(word) == 1) lengths.merge']),
    gaps: swap(right.lengths, ['        lengths.forEach(', '        int longest = Collections.max(lengths.keySet());\n        for (int length = 1; length < longest; length++) lengths.putIfAbsent(length, 0);\n        lengths.forEach(']),
  },
  place: {
    turned: swap(right.place, ['(r + 1) + " " + (c + 1)', '(c + 1) + " " + (r + 1)']),
    zero: swap(right.place, ['(r + 1) + " " + (c + 1)', 'r + " " + c']),
  },
  walk: {
    through: swap(right.walk, ['            if (!canEnter(grid, r + down, c + right)) continue;\n', '']),
    stops: swap(right.walk, [') continue;', ') break;']),
  },
  coins: {
    again: swap(right.coins, ['            grid[r][c] = \'.\';\n', '']),
    floor: swap(right.coins, ["            if (grid[r][c] == 'o') coins++;", '            coins++;']),
  },
  door: {
    once: swap(right.door, ["if (grid[r][c] == 'k') hasKey = true;\n", "if (grid[r][c] == 'k') hasKey = true;\n            if (grid[r][c] == 'D') hasKey = false;\n"]),
    open: swap(right.door, ['return hasKey', 'return true']),
    wall: swap(right.door, ['return hasKey', 'return false']),
  },
  lamp: {
    bumps: swap(right.lamp, ['            if (!canEnter', '            steps++;\n            if (!canEnter'], ['            c += right;\n            steps++;\n', '            c += right;\n']),
    last: swap(right.lamp, ["            if (grid[r][c] == 'X') {", '            if (steps == oil) {\n                end = "dark";\n                break;\n            }\n            if (grid[r][c] == \'X\') {']),
  },
  draw: {
    trail: swap(right.draw, ['        grid[r][c] = \'.\';\n        int', '        int']),
    hidden: swap(right.draw, ['        grid[r][c] = \'@\';\n', '']),
  },
}
export default slips
