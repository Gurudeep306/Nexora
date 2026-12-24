import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

const slips: PackSlips = {
  total: {
    each: swap(right.total, ['  expenses.push([category, amount])\n}\nconsole.log(\'total\', total(expenses))', '  expenses.push([category, amount])\n  console.log(\'total\', total(expenses))\n}']),
    count: swap(right.total, ['expenses.reduce((sum, [, amount]) => sum + amount, 0)', 'expenses.length']),
    last: swap(right.total, ['expenses.reduce((sum, [, amount]) => sum + amount, 0)', 'expenses.at(-1)[1]']),
  },
  refuse: {
    bare: swap(right.refuse, ['console.log(\'refused\', amount)', 'console.log(\'refused\')']),
    silent: swap(right.refuse, ['    console.log(\'refused\', amount)\n', '']),
    ends: swap(right.refuse, ['continue', 'break']),
    counted: swap(right.refuse, ['amount)\n    continue\n', 'amount)\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['expenses.pop()', 'expenses.shift()']),
    all: swap(right.undo, ['expenses.pop()', 'expenses.length = 0']),
  },
  groups: {
    alphabet: swap(right.groups, ['of byCategory(expenses)', 'of [...byCategory(expenses)].sort()']),
    rows: swap(right.groups, ['of byCategory(expenses)', 'of expenses']),
    newest: swap(right.groups, ['(sums.get(category) ?? 0) + amount', 'amount']),
  },
  order: {
    name: swap(right.order, ['.sort((a, b) => b[1] - a[1])', '.sort()']),
    small: swap(right.order, ['b[1] - a[1]', 'a[1] - b[1]']),
    equal: swap(right.order, ['(a, b) => b[1] - a[1])', '(a, b) => a[1] - b[1]).reverse()']),
    single: swap(right.order, ['  const ranked = [...byCategory(expenses)].sort((a, b) => b[1] - a[1])', '  const largest = (name) => Math.max(...expenses.filter(([category]) => category === name).map(([, amount]) => amount))\n  const ranked = [...byCategory(expenses)].sort((a, b) => largest(b[0]) - largest(a[0]))']),
  },
  limits: {
    nolimit: swap(right.limits, ['limits.get(category) ?? sum', 'limits.get(category) ?? 0']),
    at: swap(right.limits, ['limits.get(category) ?? sum', 'limits.get(category) ?? sum + 1'], ['over > 0', 'over >= 0']),
    first: swap(right.limits, ['    limits.set', '    if (!limits.has(category)) limits.set']),
    shared: swap(right.limits, ['limits.get(category)', 'limits.get(\'all\')'], ['limits.set(category, amount)', 'limits.set(\'all\', amount)']),
    newest: swap(right.limits, ['    const over = sum - (limits.get(category) ?? sum)', '    const last = expenses.findLast(([name]) => name === category)[1]\n    const over = last - (limits.get(category) ?? last)']),
  },
  count: {
    extra: swap(right.count, ['.replace(/\\n$/, \'\')', '']),
    letters: swap(right.count, ['line.split(/\\s+/).filter((word) => word !== \'\').length', 'line.length']),
    spaces: swap(right.count, ['line.split(/\\s+/).filter((word) => word !== \'\').length', "line.split(' ').length"]),
    empty: swap(right.count, ['.split(\'\\n\')\n', '.split(\'\\n\').filter((line) => line !== \'\')\n']),
  },
  clean: {
    digits: swap(right.clean, ['/[^a-z]/g', '/[^a-z0-9]/g']),
    case: swap(right.clean, ["word.toLowerCase().replace(/[^a-z]/g, '')", "word.replace(/[^a-z]/gi, '')"]),
    dash: swap(right.clean, [".filter((word) => word !== '')", '']),
  },
  top: {
    reverse: swap(right.top, ['byName(a, b))', 'byName(b, a))']),
    all: swap(right.top, ['names.slice(0, TOP)', 'names']),
  },
  ignore: {
    late: swap(right.ignore, ['.filter((word) => !ignored.includes(word))', ''], ['names.slice(0, TOP)', 'names.slice(0, TOP).filter((word) => !ignored.includes(word))']),
    gone: swap(right.ignore, ['    words++', '    if (ignored.includes(word)) continue\n    words++']),
    titled: swap(right.ignore, ['lines.shift()', 'lines[0]']),
    one: swap(right.ignore, ['wordsOf(lines.shift())', 'wordsOf(lines.shift()).slice(0, 1)']),
    part: swap(right.ignore, ['wordsOf(lines.shift())', 'wordsOf(lines.shift()).join(\' \')']),
  },
  where: {
    first: swap(right.where, ['    foundOn.get(word).add(i + 1)', '    if (foundOn.get(word).size === 0) foundOn.get(word).add(i + 1)']),
    last: swap(right.where, ['    if (!foundOn.has(word)) foundOn.set(word, new Set())\n    foundOn.get(word).add(i + 1)', '    foundOn.set(word, new Set([i + 1]))']),
    twice: swap(right.where, ['new Set()', '[]'], ['.add(i + 1)', '.push(i + 1)']),
    zero: swap(right.where, ['.add(i + 1)', '.add(i)']),
  },
  lengths: {
    number: swap(right.lengths, ['\'#\'.repeat(lengths.get(length))', 'lengths.get(length)']),
    astext: swap(right.lengths, ['.sort((a, b) => a - b)', '.sort()']),
    different: swap(right.lengths, ['    lengths.set(', '    if (counts.get(word) === 1) lengths.set(']),
    gaps: swap(right.lengths, ['of [...lengths.keys()].sort((a, b) => a - b)', 'of Array.from({ length: Math.max(...lengths.keys()) }, (_, i) => i + 1)'], ['lengths.get(length)))', 'lengths.get(length) ?? 0))']),
  },
  place: {
    turned: swap(right.place, ['r + 1, c + 1', 'c + 1, r + 1']),
    zero: swap(right.place, ["'at', r + 1, c + 1", "'at', r, c"]),
  },
  walk: {
    updown: swap(right.walk, ['n: [-1, 0]', 'n: [1, 0]'], ['s: [1, 0]', 's: [-1, 0]']),
    through: swap(right.walk, ['  if (!canEnter(grid, r + down, c + right)) continue\n', '']),
    stops: swap(right.walk, [') continue', ') break']),
    edges: swap(right.walk, ['  if (r < 0 || r === grid.length || c < 0 || c === grid[0].length) return false', '  if (r === grid.length || c === grid[0].length) return false\n  if (r < 0 || c < 0) return true']),
  },
  coins: {
    all: swap(right.coins, ['  if (grid[r][c] === \'o\') coins++\n', ''], ['let coins = 0', 'const coins = grid.flat().filter((place) => place === \'o\').length']),
    again: swap(right.coins, ['  grid[r][c] = \'.\'\n', '']),
    floor: swap(right.coins, ["  if (grid[r][c] === 'o') coins++", '  coins++']),
  },
  door: {
    once: swap(right.door, ["if (grid[r][c] === 'k') hasKey = true\n", "if (grid[r][c] === 'k') hasKey = true\n  if (grid[r][c] === 'D') hasKey = false\n"]),
    open: swap(right.door, ['return hasKey', 'return true']),
    wall: swap(right.door, ['return hasKey', 'return false']),
  },
  lamp: {
    after: swap(right.lamp, ['    end = \'dark\'\n    break\n', '    end = \'dark\'\n']),
    late: swap(right.lamp, ['  if (steps === oil) {\n    end = \'dark\'\n    break\n  }\n', ''], ['for (const move of moves) {\n', 'for (const move of moves) {\n  if (steps === oil) {\n    end = \'dark\'\n    break\n  }\n']),
    bumps: swap(right.lamp, ['  if (!canEnter', '  steps++\n  if (!canEnter'], ['  c += right\n  steps++\n', '  c += right\n']),
    last: swap(right.lamp, ["  if (grid[r][c] === 'X') {", '  if (steps === oil) {\n    end = \'dark\'\n    break\n  }\n  if (grid[r][c] === \'X\') {']),
  },
  draw: {
    old: swap(right.draw, ['for (const row of grid) console.log(row.join(\'\'))', 'for (const row of words.slice(1, rows + 1)) console.log(row)']),
    trail: swap(right.draw, ['grid[r][c] = \'.\'\nlet', 'let']),
    hidden: swap(right.draw, ['grid[r][c] = \'@\'\n', '']),
  },
}
export default slips
