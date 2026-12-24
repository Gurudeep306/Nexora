import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

const slips: PackSlips = {
  total: {
    each: swap(right.total, ['    expenses.append((category, amount))\nprint(', '    expenses.append((category, amount))\n    print(']),
    count: swap(right.total, ['sum(amount for _, amount in expenses)', 'len(expenses)']),
    last: swap(right.total, ['sum(amount for _, amount in expenses)', 'expenses[-1][1]']),
  },
  refuse: {
    bare: swap(right.refuse, ['print("refused", amount)', 'print("refused")']),
    silent: swap(right.refuse, ['        print("refused", amount)\n', '']),
    ends: swap(right.refuse, ['        continue\n', '        break\n']),
    counted: swap(right.refuse, ['        print("refused", amount)\n        continue\n', '        print("refused", amount)\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['expenses.pop()', 'expenses.pop(0)']),
    all: swap(right.undo, ['expenses.pop()', 'expenses.clear()']),
    nothing: swap(right.undo, ['        if expenses:\n            expenses.pop()\n', '        expenses.pop()\n']),
  },
  groups: {
    alphabet: swap(right.groups, ['for category in sums:', 'for category in sorted(sums):']),
    rows: swap(right.groups, ['    sums = by_category(expenses)\n    for category in sums:\n        print(category, sums[category])\n', '    for category, amount in expenses:\n        print(category, amount)\n']),
    newest: swap(right.groups, ['sums.get(category, 0) + amount', 'amount']),
  },
  order: {
    name: swap(right.order, ['sorted(sums, key=sums.get, reverse=True)', 'sorted(sums)']),
    small: swap(right.order, [', reverse=True', '']),
    equal: swap(right.order, ['sorted(sums, key=sums.get, reverse=True)', 'reversed(sorted(sums, key=sums.get))']),
    single: swap(right.order, ['    for category in sorted(sums, key=sums.get, reverse=True):', '    largest = {}\n    for category, amount in expenses:\n        largest[category] = max(amount, largest.get(category, 0))\n    for category in sorted(sums, key=largest.get, reverse=True):']),
  },
  limits: {
    nolimit: swap(right.limits, ['limits.get(category, sums[category])', 'limits.get(category, 0)']),
    at: swap(right.limits, ['limits.get(category, sums[category])', 'limits.get(category, sums[category] + 1)'], ['over > 0', 'over >= 0']),
    first: swap(right.limits, ['limits[command[1]] = int(command[2])', 'limits.setdefault(command[1], int(command[2]))']),
    shared: swap(right.limits, ['limits.get(category, sums[category])', 'limits.get("all", sums[category])'], ['limits[command[1]] = int', 'limits["all"] = int']),
    newest: swap(right.limits, ['        over = sums[category] - limits.get(category, sums[category])', '        last = [amount for name, amount in expenses if name == category][-1]\n        over = last - limits.get(category, last)']),
  },
  count: {
    extra: swap(right.count, ['.splitlines()', '.split("\\n")']),
    letters: swap(right.count, ['len(line.split())', 'len(line)']),
    spaces: swap(right.count, ['len(line.split())', 'len(line.split(" "))']),
    empty: swap(right.count, ['.splitlines()', '.splitlines()\nlines = [line for line in lines if line]']),
  },
  clean: {
    digits: swap(right.clean, ['if "a" <= c <= "z"', 'if c.isalnum()']),
    case: swap(right.clean, ['for c in word.lower() if "a" <= c <= "z"', 'for c in word if "a" <= c.lower() <= "z"']),
    dash: swap(right.clean, ['[word for word in cleaned if word]', 'cleaned']),
  },
  top: {
    reverse: swap(right.top, ['key=lambda word: (-counts[word], word))', 'key=lambda word: (counts[word], word), reverse=True)']),
    all: swap(right.top, ['ranked[:TOP]', 'ranked']),
  },
  ignore: {
    late: swap(right.ignore, ['[word for word in counts if word not in ignored]', 'list(counts)'], ['return ranked[:TOP]', 'return [word for word in ranked[:TOP] if word not in ignored]']),
    gone: swap(right.ignore, ['        counts[word] = counts.get(word, 0) + 1', '        if word not in ignored:\n            counts[word] = counts.get(word, 0) + 1']),
    titled: swap(right.ignore, ['lines.pop(0)', 'lines[0]']),
    one: swap(right.ignore, ['words_of(lines.pop(0))', 'words_of(lines.pop(0))[:1]']),
    part: swap(right.ignore, ['words_of(lines.pop(0))', '" ".join(words_of(lines.pop(0)))']),
  },
  where: {
    first: swap(right.where, ['        if number not in found_on[word]:', '        if not found_on[word]:']),
    last: swap(right.where, ['        found_on.setdefault(word, [])\n        if number not in found_on[word]:\n            found_on[word].append(number)', '        found_on[word] = [number]']),
    twice: swap(right.where, ['        if number not in found_on[word]:\n            found_on[word]', '        found_on[word]']),
    zero: swap(right.where, ['enumerate(lines, 1)', 'enumerate(lines)']),
  },
  lengths: {
    number: swap(right.lengths, ['print(length, "#" * lengths[length])', 'print(length, lengths[length])']),
    different: swap(right.lengths, ['        lengths[len(word)] = lengths.get(len(word), 0) + 1\n', ''], ['\nprint("lines"', '\nfor word in counts:\n    lengths[len(word)] = lengths.get(len(word), 0) + 1\nprint("lines"']),
    gaps: swap(right.lengths, ['sorted(lengths)', 'range(1, max(lengths) + 1)'], ['lengths[length])', 'lengths.get(length, 0))']),
  },
  place: {
    turned: swap(right.place, ['r + 1, c + 1', 'c + 1, r + 1']),
    zero: swap(right.place, ['r + 1, c + 1', 'r, c']),
  },
  walk: {
    updown: swap(right.walk, ['"n": (-1, 0)', '"n": (1, 0)'], ['"s": (1, 0)', '"s": (-1, 0)']),
    through: swap(right.walk, ['    if not can_enter(grid, r + down, c + right):\n        continue\n', '']),
    stops: swap(right.walk, ['        continue', '        break']),
    edges: swap(right.walk, ['r < 0 or r == len(grid) or c < 0 or c == len(grid[0])', 'r == len(grid) or c == len(grid[0])']),
  },
  coins: {
    all: swap(right.coins, ['    if grid[r][c] == "o":\n        coins += 1\n', ''], ['coins = 0\n', 'coins = sum(row.count("o") for row in grid)\n']),
    again: swap(right.coins, ['    grid[r][c] = "."\n', '']),
    floor: swap(right.coins, ['    if grid[r][c] == "o":\n        coins += 1', '    coins += 1']),
  },
  door: {
    once: swap(right.door, ['        has_key = True\n', '        has_key = True\n    if grid[r][c] == "D":\n        has_key = False\n']),
    open: swap(right.door, ['return has_key', 'return True']),
    wall: swap(right.door, ['return has_key', 'return False']),
  },
  lamp: {
    after: swap(right.lamp, ['        end = "dark"\n        break\n', '        end = "dark"\n']),
    late: swap(right.lamp, ['    if steps == oil:\n        end = "dark"\n        break\n', ''], ['for move in moves:\n', 'for move in moves:\n    if steps == oil:\n        end = "dark"\n        break\n']),
    bumps: swap(right.lamp, ['    if not can_enter', '    steps += 1\n    if not can_enter'], ['    c += right\n    steps += 1\n', '    c += right\n']),
    last: swap(right.lamp, ['    if grid[r][c] == "X":', '    if steps == oil:\n        end = "dark"\n        break\n    if grid[r][c] == "X":']),
  },
  draw: {
    old: swap(right.draw, ['for row in grid:\n', 'for row in words[1:rows + 1]:\n']),
    trail: swap(right.draw, ['grid[r][c] = "."\ncoins', 'coins']),
    hidden: swap(right.draw, ['grid[r][c] = "@"\n', '']),
  },
}
export default slips
