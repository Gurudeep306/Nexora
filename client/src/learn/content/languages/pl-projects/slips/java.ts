import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

const slips: PackSlips = {
  total: {
    each: swap(right.total, ['            amounts.add(amount);\n        }\n        System.out.println("total " + total(amounts));\n', '            amounts.add(amount);\n            System.out.println("total " + total(amounts));\n        }\n']),
    count: swap(right.total, ['sum += amount;', 'sum++;']),
    last: swap(right.total, ['sum += amount;', 'sum = amount;']),
  },
  refuse: {
    bare: swap(right.refuse, ['"refused " + amount', '"refused"']),
    silent: swap(right.refuse, ['                System.out.println("refused " + amount);\n', '']),
    ends: swap(right.refuse, ['continue;', 'break;']),
    counted: swap(right.refuse, ['amount);\n                continue;\n', 'amount);\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['amounts.remove(amounts.size() - 1)', 'amounts.remove(0)']),
    all: swap(right.undo, ['if (!amounts.isEmpty()) amounts.remove(amounts.size() - 1);', 'amounts.clear();']),
    nothing: swap(right.undo, ['if (!amounts.isEmpty()) amounts.remove', 'amounts.remove']),
  },
  groups: {
    alphabet: swap(right.groups, ['new LinkedHashMap<>()', 'new TreeMap<>()']),
    rows: swap(right.groups, ['        byCategory(names, amounts).forEach((category, sum) -> System.out.println(category + " " + sum));', '        for (int i = 0; i < names.size(); i++) System.out.println(names.get(i) + " " + amounts.get(i));']),
    newest: swap(right.groups, ['sums.merge(names.get(i), amounts.get(i), Integer::sum)', 'sums.put(names.get(i), amounts.get(i))']),
  },
  order: {
    name: swap(right.order, ['b.getValue() - a.getValue()', 'a.getKey().compareTo(b.getKey())']),
    small: swap(right.order, ['b.getValue() - a.getValue()', 'a.getValue() - b.getValue()']),
    equal: swap(right.order, ['        ranked.sort(', '        Collections.reverse(ranked);\n        ranked.sort(']),
    single: swap(right.order, ['        ranked.sort((a, b) -> b.getValue() - a.getValue());', '        Map<String, Integer> largest = new HashMap<>();\n        for (int i = 0; i < names.size(); i++) largest.merge(names.get(i), amounts.get(i), Math::max);\n        ranked.sort((a, b) -> largest.get(b.getKey()) - largest.get(a.getKey()));']),
  },
  limits: {
    nolimit: swap(right.limits, ['limits.getOrDefault(entry.getKey(), entry.getValue())', 'limits.getOrDefault(entry.getKey(), 0)']),
    at: swap(right.limits, ['limits.getOrDefault(entry.getKey(), entry.getValue())', 'limits.getOrDefault(entry.getKey(), entry.getValue() + 1)'], ['over > 0', 'over >= 0']),
    first: swap(right.limits, ['limits.put(name, amount)', 'limits.putIfAbsent(name, amount)']),
    shared: swap(right.limits, ['limits.getOrDefault(entry.getKey(), entry.getValue())', 'limits.getOrDefault("all", entry.getValue())'], ['limits.put(name, amount)', 'limits.put("all", amount)']),
    newest: swap(right.limits, ['            int over = entry.getValue() - limits.getOrDefault(entry.getKey(), entry.getValue());', '            int last = amounts.get(names.lastIndexOf(entry.getKey()));\n            int over = last - limits.getOrDefault(entry.getKey(), last);']),
  },
  count: {
    extra: swap(right.count, ['int lines = 0;', 'int lines = 1;']),
    letters: swap(right.count, ['new StringTokenizer(line).countTokens()', 'line.length()']),
    spaces: swap(right.count, ['new StringTokenizer(line).countTokens()', 'line.split(" ").length']),
    empty: swap(right.count, ['            lines++;', '            if (line.isEmpty()) continue;\n            lines++;']),
  },
  clean: {
    digits: swap(right.clean, ['[^a-z]', '[^a-z0-9]']),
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
    one: swap(right.ignore, ['names.removeAll(ignored)', 'names.removeAll(ignored.subList(0, Math.min(1, ignored.size())))']),
    part: swap(right.ignore, ['names.removeAll(ignored)', 'names.removeIf(word -> String.join(" ", ignored).contains(word))']),
  },
  where: {
    first: swap(right.where, ['foundOn.computeIfAbsent(word, w -> new LinkedHashSet<>()).add(lines)', 'foundOn.putIfAbsent(word, Set.of(lines))']),
    last: swap(right.where, ['foundOn.computeIfAbsent(word, w -> new LinkedHashSet<>()).add(lines)', 'foundOn.put(word, Set.of(lines))']),
    twice: swap(right.where, ['Map<String, Set<Integer>>', 'Map<String, List<Integer>>'], ['new LinkedHashSet<>()', 'new ArrayList<>()']),
    zero: swap(right.where, ['.add(lines)', '.add(lines - 1)']),
  },
  lengths: {
    number: swap(right.lengths, ['"#".repeat(count)', 'count']),
    different: swap(right.lengths, ['                lengths.merge', '                if (counts.get(word) == 1) lengths.merge']),
    gaps: swap(right.lengths, ['        lengths.forEach(', '        int longest = Collections.max(lengths.keySet());\n        for (int length = 1; length < longest; length++) lengths.putIfAbsent(length, 0);\n        lengths.forEach(']),
  },
  place: {
    turned: swap(right.place, ['(r + 1) + " " + (c + 1)', '(c + 1) + " " + (r + 1)']),
    zero: swap(right.place, ['(r + 1) + " " + (c + 1)', 'r + " " + c']),
  },
  walk: {
    updown: swap(right.walk, ['\'n\', new int[] {-1, 0}', '\'n\', new int[] {1, 0}'], ['\'s\', new int[] {1, 0}', '\'s\', new int[] {-1, 0}']),
    through: swap(right.walk, ['            if (!canEnter(grid, r + down, c + right)) continue;\n', '']),
    stops: swap(right.walk, [') continue;', ') break;']),
    edges: swap(right.walk, ['        if (r < 0 || r == grid.length || c < 0 || c == grid[0].length) return false;', '        if (r == grid.length || c == grid[0].length) return false;\n        if (r < 0 || c < 0) return true;']),
  },
  coins: {
    all: swap(right.coins, ['            if (grid[r][c] == \'o\') coins++;\n', ''], ['        int coins = 0;\n', '        int coins = 0;\n        for (char[] row : grid) {\n            for (char place : row) if (place == \'o\') coins++;\n        }\n']),
    again: swap(right.coins, ['            grid[r][c] = \'.\';\n', '']),
    floor: swap(right.coins, ["            if (grid[r][c] == 'o') coins++;", '            coins++;']),
  },
  door: {
    once: swap(right.door, ["if (grid[r][c] == 'k') hasKey = true;\n", "if (grid[r][c] == 'k') hasKey = true;\n            if (grid[r][c] == 'D') hasKey = false;\n"]),
    open: swap(right.door, ['return hasKey', 'return true']),
    wall: swap(right.door, ['return hasKey', 'return false']),
  },
  lamp: {
    after: swap(right.lamp, ['                end = "dark";\n                break;\n', '                end = "dark";\n']),
    late: swap(right.lamp, ['            if (steps == oil) {\n                end = "dark";\n                break;\n            }\n', ''], ['        for (char move : moves.toCharArray()) {\n', '        for (char move : moves.toCharArray()) {\n            if (steps == oil) {\n                end = "dark";\n                break;\n            }\n']),
    bumps: swap(right.lamp, ['            if (!canEnter', '            steps++;\n            if (!canEnter'], ['            c += right;\n            steps++;\n', '            c += right;\n']),
    last: swap(right.lamp, ["            if (grid[r][c] == 'X') {", '            if (steps == oil) {\n                end = "dark";\n                break;\n            }\n            if (grid[r][c] == \'X\') {']),
  },
  draw: {
    old: swap(right.draw, ['        grid[r][c] = \'.\';\n        int coins', '        char[][] start = new char[rows][];\n        for (int i = 0; i < rows; i++) start[i] = grid[i].clone();\n        grid[r][c] = \'.\';\n        int coins'], ['for (char[] row : grid) System', 'for (char[] row : start) System']),
    trail: swap(right.draw, ['        grid[r][c] = \'.\';\n        int', '        int']),
    hidden: swap(right.draw, ['        grid[r][c] = \'@\';\n', '']),
  },
}
export default slips
