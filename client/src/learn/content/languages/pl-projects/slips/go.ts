import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

const slips: PackSlips = {
  total: {
    count: swap(right.total, ['\tsum := 0\n\tfor _, amount := range amounts {\n\t\tsum += amount\n\t}\n\treturn sum', '\treturn len(amounts)']),
    last: swap(right.total, ['sum += amount', 'sum = amount']),
  },
  refuse: {
    counted: swap(right.refuse, ['amount)\n\t\t\tcontinue\n', 'amount)\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['amounts[:len(amounts)-1]', 'amounts[1:]']),
    all: swap(right.undo, ['amounts[:len(amounts)-1]', 'nil']),
  },
  groups: {
    rows: swap(right.groups, ['\torder, sums := byCategory(names, amounts)\n\tfor _, category := range order {\n\t\tfmt.Println(category, sums[category])', '\tfor i, category := range names {\n\t\tfmt.Println(category, amounts[i])']),
    newest: swap(right.groups, ['sums[name] += amounts[i]', 'sums[name] = amounts[i]']),
  },
  order: {
    small: swap(right.order, ['sums[order[i]] > sums[order[j]]', 'sums[order[i]] < sums[order[j]]']),
    equal: swap(right.order, ['\tsort.SliceStable(order, func(i, j int) bool { return sums[order[i]] > sums[order[j]] })', '\tslices.Reverse(order)\n\tsort.SliceStable(order, func(i, j int) bool { return sums[order[i]] > sums[order[j]] })'], ['\t"sort"', '\t"slices"\n\t"sort"']),
  },
  limits: {
    at: swap(right.limits, ['sums[category] > limit', 'sums[category] >= limit']),
    first: swap(right.limits, ['\t\t\tlimits[name] = amount', '\t\t\tif limits[name] == 0 {\n\t\t\t\tlimits[name] = amount\n\t\t\t}']),
  },
  count: {
    spaces: swap(right.count, ['len(strings.Fields(in.Text()))', 'len(strings.Split(in.Text(), " "))']),
    empty: swap(right.count, ['\t\tlines++', '\t\tif in.Text() == "" {\n\t\t\tcontinue\n\t\t}\n\t\tlines++']),
  },
  clean: {
    case: swap(right.clean, ["if c < 'a' || c > 'z' {", 'if !strings.ContainsRune("abcdefghijklmnopqrstuvwxyz", c|32) {'], ['strings.ToLower(word)', 'word']),
    dash: swap(right.clean, ['\t\tif word = clean(word); word != "" {\n\t\t\twords = append(words, word)\n\t\t}', '\t\twords = append(words, clean(word))']),
  },
  top: {
    reverse: swap(right.top, ['return a < b', 'return a > b']),
    all: swap(right.top, ['names[:min(top, len(names))]', 'names']),
  },
  ignore: {
    late: swap(right.ignore, ['\t\tif !ignored[word] {\n\t\t\tnames = append(names, word)\n\t\t}\n', '\t\tnames = append(names, word)\n'], ['\treturn names[:min(top, len(names))]\n', '\tleft := []string{}\n\tfor _, word := range names[:min(top, len(names))] {\n\t\tif !ignored[word] {\n\t\t\tleft = append(left, word)\n\t\t}\n\t}\n\treturn left\n']),
    gone: swap(right.ignore, ['\t\t\twords++', '\t\t\tif ignored[word] {\n\t\t\t\tcontinue\n\t\t\t}\n\t\t\twords++']),
    titled: swap(right.ignore, ['\tfor in.Scan() {', '\tlines++\n\tfor word := range ignored {\n\t\twords++\n\t\tcounts[word]++\n\t}\n\tfor in.Scan() {']),
  },
  where: {
    twice: swap(right.where, ['\t\t\ton := foundOn[word]\n\t\t\tif len(on) == 0 || on[len(on)-1] != lines {\n\t\t\t\tfoundOn[word] = append(on, lines)\n\t\t\t}', '\t\t\tfoundOn[word] = append(foundOn[word], lines)']),
    zero: swap(right.where, ['fmt.Print(" ", number)', 'fmt.Print(" ", number-1)']),
  },
  lengths: {
    different: swap(right.lengths, ['\t\t\tlengths[len(word)]++', '\t\t\tif counts[word] == 1 {\n\t\t\t\tlengths[len(word)]++\n\t\t\t}']),
    gaps: swap(right.lengths, ['\t\tif lengths[length] > 0 {\n\t\t\tfmt.Println(length, strings.Repeat("#", lengths[length]))\n\t\t}', '\t\tfmt.Println(length, strings.Repeat("#", lengths[length]))']),
  },
  place: {
    turned: swap(right.place, ['r+1, c+1', 'c+1, r+1']),
    zero: swap(right.place, ['r+1, c+1', 'r, c']),
  },
  walk: {
    through: swap(right.walk, ['\t\tif !canEnter(grid, r+down, c+right) {\n\t\t\tcontinue\n\t\t}\n', '']),
    stops: swap(right.walk, ['continue', 'break']),
  },
  coins: {
    again: swap(right.coins, ['\t\tgrid[r][c] = \'.\'\n', '']),
    floor: swap(right.coins, ['\t\tif grid[r][c] == \'o\' {\n\t\t\tcoins++\n\t\t}', '\t\tcoins++']),
  },
  door: {
    once: swap(right.door, ['\t\t\thasKey = true\n\t\t}\n', "\t\t\thasKey = true\n\t\t}\n\t\tif grid[r][c] == 'D' {\n\t\t\thasKey = false\n\t\t}\n"]),
    open: swap(right.door, ['return hasKey', 'return true']),
    wall: swap(right.door, ['return hasKey', 'return false']),
  },
  lamp: {
    bumps: swap(right.lamp, ['\t\tif !canEnter', '\t\ttaken++\n\t\tif !canEnter'], ['\t\tc += right\n\t\ttaken++\n', '\t\tc += right\n']),
    last: swap(right.lamp, ["		if grid[r][c] == 'X' {", '\t\tif taken == oil {\n\t\t\tend = "dark"\n\t\t\tbreak\n\t\t}\n\t\tif grid[r][c] == \'X\' {']),
  },
  draw: {
    trail: swap(right.draw, ['\tgrid[r][c] = \'.\'\n\tcoins', '\tcoins']),
    hidden: swap(right.draw, ['\tgrid[r][c] = \'@\'\n', '']),
  },
}
export default slips
