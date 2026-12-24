import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

const slips: PackSlips = {
  total: {
    each: swap(right.total, ['\t\tamounts = append(amounts, amount)\n\t}\n\tfmt.Println("total", total(amounts))', '\t\tamounts = append(amounts, amount)\n\t\tfmt.Println("total", total(amounts))\n\t}']),
    count: swap(right.total, ['\tsum := 0\n\tfor _, amount := range amounts {\n\t\tsum += amount\n\t}\n\treturn sum', '\treturn len(amounts)']),
    last: swap(right.total, ['sum += amount', 'sum = amount']),
  },
  refuse: {
    bare: swap(right.refuse, ['fmt.Println("refused", amount)', 'fmt.Println("refused")']),
    silent: swap(right.refuse, ['\t\t\tfmt.Println("refused", amount)\n', '']),
    ends: swap(right.refuse, ['continue', 'break']),
    counted: swap(right.refuse, ['amount)\n\t\t\tcontinue\n', 'amount)\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['amounts[:len(amounts)-1]', 'amounts[1:]']),
    all: swap(right.undo, ['amounts[:len(amounts)-1]', 'nil']),
    nothing: swap(right.undo, ['\t\t\tif len(amounts) > 0 {\n\t\t\t\tamounts = amounts[:len(amounts)-1]\n\t\t\t}\n', '\t\t\tamounts = amounts[:len(amounts)-1]\n']),
  },
  groups: {
    alphabet: swap(right.groups, ['\torder, sums := byCategory(names, amounts)\n', '\torder, sums := byCategory(names, amounts)\n\tsort.Strings(order)\n'], ['import "fmt"', 'import (\n\t"fmt"\n\t"sort"\n)']),
    rows: swap(right.groups, ['\torder, sums := byCategory(names, amounts)\n\tfor _, category := range order {\n\t\tfmt.Println(category, sums[category])', '\tfor i, category := range names {\n\t\tfmt.Println(category, amounts[i])']),
    newest: swap(right.groups, ['sums[name] += amounts[i]', 'sums[name] = amounts[i]']),
  },
  order: {
    name: swap(right.order, ['\tsort.SliceStable(order, func(i, j int) bool { return sums[order[i]] > sums[order[j]] })', '\tsort.Strings(order)']),
    small: swap(right.order, ['sums[order[i]] > sums[order[j]]', 'sums[order[i]] < sums[order[j]]']),
    equal: swap(right.order, ['\tsort.SliceStable(order, func(i, j int) bool { return sums[order[i]] > sums[order[j]] })', '\tslices.Reverse(order)\n\tsort.SliceStable(order, func(i, j int) bool { return sums[order[i]] > sums[order[j]] })'], ['\t"sort"', '\t"slices"\n\t"sort"']),
    single: swap(right.order, ['\tsort.SliceStable(order, func(i, j int) bool { return sums[order[i]] > sums[order[j]] })', '\tlargest := map[string]int{}\n\tfor i, name := range names {\n\t\tlargest[name] = max(largest[name], amounts[i])\n\t}\n\tsort.SliceStable(order, func(i, j int) bool { return largest[order[i]] > largest[order[j]] })']),
  },
  limits: {
    nolimit: swap(right.limits, ['limit, set := limits[category]; set && sums', 'limit := limits[category]; sums']),
    at: swap(right.limits, ['sums[category] > limit', 'sums[category] >= limit']),
    first: swap(right.limits, ['\t\t\tlimits[name] = amount', '\t\t\tif limits[name] == 0 {\n\t\t\t\tlimits[name] = amount\n\t\t\t}']),
    shared: swap(right.limits, ['limits[category]; set', 'limits["all"]; set'], ['limits[name] = amount', 'limits["all"] = amount']),
    newest: swap(right.limits, ['\t\tif limit, set := limits[category]; set && sums[category] > limit {\n\t\t\tfmt.Print(" over by ", sums[category]-limit)', '\t\tlast := 0\n\t\tfor i, name := range names {\n\t\t\tif name == category {\n\t\t\t\tlast = amounts[i]\n\t\t\t}\n\t\t}\n\t\tif limit, set := limits[category]; set && last > limit {\n\t\t\tfmt.Print(" over by ", last-limit)']),
  },
  count: {
    extra: swap(right.count, ['lines := 0', 'lines := 1']),
    letters: swap(right.count, ['len(strings.Fields(in.Text()))', 'len(in.Text())'], ['\t"strings"\n', '']),
    spaces: swap(right.count, ['len(strings.Fields(in.Text()))', 'len(strings.Split(in.Text(), " "))']),
    empty: swap(right.count, ['\t\tlines++', '\t\tif in.Text() == "" {\n\t\t\tcontinue\n\t\t}\n\t\tlines++']),
  },
  clean: {
    digits: swap(right.clean, ['if c < \'a\' || c > \'z\' {', 'if (c < \'a\' || c > \'z\') && (c < \'0\' || c > \'9\') {']),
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
    one: swap(right.ignore, ['\t\tignored[word] = true\n', '\t\tignored[word] = true\n\t\tbreak\n']),
    part: swap(right.ignore, ['\t\tif !ignored[word] {', '\t\tpart := false\n\t\tfor long := range ignored {\n\t\t\tpart = part || strings.Contains(long, word)\n\t\t}\n\t\tif !part {']),
  },
  where: {
    first: swap(right.where, ['len(on) == 0 || on[len(on)-1] != lines', 'len(on) == 0']),
    last: swap(right.where, ['\t\t\ton := foundOn[word]\n\t\t\tif len(on) == 0 || on[len(on)-1] != lines {\n\t\t\t\tfoundOn[word] = append(on, lines)\n\t\t\t}', '\t\t\tfoundOn[word] = []int{lines}']),
    twice: swap(right.where, ['\t\t\ton := foundOn[word]\n\t\t\tif len(on) == 0 || on[len(on)-1] != lines {\n\t\t\t\tfoundOn[word] = append(on, lines)\n\t\t\t}', '\t\t\tfoundOn[word] = append(foundOn[word], lines)']),
    zero: swap(right.where, ['fmt.Print(" ", number)', 'fmt.Print(" ", number-1)']),
  },
  lengths: {
    number: swap(right.lengths, ['strings.Repeat("#", lengths[length])', 'lengths[length]']),
    different: swap(right.lengths, ['\t\t\tlengths[len(word)]++', '\t\t\tif counts[word] == 1 {\n\t\t\t\tlengths[len(word)]++\n\t\t\t}']),
    gaps: swap(right.lengths, ['\t\tif lengths[length] > 0 {\n\t\t\tfmt.Println(length, strings.Repeat("#", lengths[length]))\n\t\t}', '\t\tfmt.Println(length, strings.Repeat("#", lengths[length]))']),
  },
  place: {
    turned: swap(right.place, ['r+1, c+1', 'c+1, r+1']),
    zero: swap(right.place, ['r+1, c+1', 'r, c']),
  },
  walk: {
    updown: swap(right.walk, ['\'n\': {-1, 0}', '\'n\': {1, 0}'], ['\'s\': {1, 0}', '\'s\': {-1, 0}']),
    through: swap(right.walk, ['\t\tif !canEnter(grid, r+down, c+right) {\n\t\t\tcontinue\n\t\t}\n', '']),
    stops: swap(right.walk, ['continue', 'break']),
    edges: swap(right.walk, ['\tif r < 0 || r == len(grid) || c < 0 || c == len(grid[0]) {\n\t\treturn false\n\t}\n', '\tif r == len(grid) || c == len(grid[0]) {\n\t\treturn false\n\t}\n\tif r < 0 || c < 0 {\n\t\treturn true\n\t}\n']),
  },
  coins: {
    all: swap(right.coins, ['\t\tif grid[r][c] == \'o\' {\n\t\t\tcoins++\n\t\t}\n', ''], ['\tcoins := 0\n', '\tcoins := 0\n\tfor _, row := range grid {\n\t\tcoins += strings.Count(string(row), "o")\n\t}\n']),
    again: swap(right.coins, ['\t\tgrid[r][c] = \'.\'\n', '']),
    floor: swap(right.coins, ['\t\tif grid[r][c] == \'o\' {\n\t\t\tcoins++\n\t\t}', '\t\tcoins++']),
  },
  door: {
    once: swap(right.door, ['\t\t\thasKey = true\n\t\t}\n', "\t\t\thasKey = true\n\t\t}\n\t\tif grid[r][c] == 'D' {\n\t\t\thasKey = false\n\t\t}\n"]),
    open: swap(right.door, ['return hasKey', 'return true']),
    wall: swap(right.door, ['return hasKey', 'return false']),
  },
  lamp: {
    after: swap(right.lamp, ['\t\t\tend = "dark"\n\t\t\tbreak\n', '\t\t\tend = "dark"\n']),
    late: swap(right.lamp, ['\t\tif taken == oil {\n\t\t\tend = "dark"\n\t\t\tbreak\n\t\t}\n', ''], ['\tfor _, move := range moves {\n', '\tfor _, move := range moves {\n\t\tif taken == oil {\n\t\t\tend = "dark"\n\t\t\tbreak\n\t\t}\n']),
    bumps: swap(right.lamp, ['\t\tif !canEnter', '\t\ttaken++\n\t\tif !canEnter'], ['\t\tc += right\n\t\ttaken++\n', '\t\tc += right\n']),
    last: swap(right.lamp, ["		if grid[r][c] == 'X' {", '\t\tif taken == oil {\n\t\t\tend = "dark"\n\t\t\tbreak\n\t\t}\n\t\tif grid[r][c] == \'X\' {']),
  },
  draw: {
    old: swap(right.draw, ['\tgrid[r][c] = \'.\'\n\tcoins := 0', '\tstart := []string{}\n\tfor _, row := range grid {\n\t\tstart = append(start, string(row))\n\t}\n\tgrid[r][c] = \'.\'\n\tcoins := 0'], ['\tfor _, row := range grid {\n\t\tfmt.Println(string(row))', '\tfor _, row := range start {\n\t\tfmt.Println(row)']),
    trail: swap(right.draw, ['\tgrid[r][c] = \'.\'\n\tcoins', '\tcoins']),
    hidden: swap(right.draw, ['\tgrid[r][c] = \'@\'\n', '']),
  },
}
export default slips
