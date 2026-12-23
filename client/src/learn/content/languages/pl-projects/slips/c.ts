import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

const slips: PackSlips = {
  total: {
    count: swap(right.total, ['    int sum = 0;\n    for (int i = 0; i < count; i++) sum += amounts[i];\n    return sum;', '    return amounts[0] > 0 ? count : 0;']),
    last: swap(right.total, ['sum += amounts[i]', 'sum = amounts[i]']),
  },
  refuse: {
    counted: swap(right.refuse, ['amount);\n            continue;\n', 'amount);\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['            if (count > 0) count--;', '            for (int i = 1; i < count; i++) amounts[i - 1] = amounts[i];\n            if (count > 0) count--;']),
    all: swap(right.undo, ['if (count > 0) count--;', 'count = 0;']),
  },
  groups: {
    rows: swap(right.groups, ['    for (int i = 0; i < group_count; i++) {\n        printf("%s %d\\n", groups[i], sums[i]);', '    for (int i = 0; i < count; i++) {\n        printf("%s %d\\n", names[i], amounts[i]);']),
    newest: swap(right.groups, ['sums[at] += amounts[i]', 'sums[at] = amounts[i]']),
  },
  order: {
    small: swap(right.order, ['sums[i] > sums[best]', 'sums[i] < sums[best]'], ['sums[best] = 0; // printed', 'sums[best] = 1000000; // printed']),
    equal: swap(right.order, ['sums[i] > sums[best]', 'sums[i] >= sums[best]']),
  },
  limits: {
    at: swap(right.limits, ['sums[best] > limits[at]', 'sums[best] >= limits[at]']),
    first: swap(right.limits, ['            if (at == limit_count) strcpy(limited[limit_count++], name);\n            limits[at] = amount;', '            if (at < limit_count) continue;\n            strcpy(limited[limit_count++], name);\n            limits[at] = amount;']),
  },
  count: {
    spaces: swap(right.count, ['        for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {\n            words++;', '        words++;\n        for (int i = 0; line[i] != \'\\0\'; i++) {\n            if (line[i] == \' \') words++;'], ['#include <string.h>\n', ''], ['#define SPACE " \\t\\n"\n', '']),
    empty: swap(right.count, ['        lines++;', '        if (line[0] == \'\\n\') continue;\n        lines++;']),
  },
  clean: {
    case: swap(right.clean, ['(char)tolower((unsigned char)word[i])', 'word[i]']),
    dash: swap(right.clean, ['            if (clean(word) == 0) continue;', '            clean(word);']),
  },
  top: {
    reverse: swap(right.top, ['strcmp(different[i], different[best]) < 0', 'strcmp(different[i], different[best]) > 0']),
    all: swap(right.top, ['n < TOP && n < size', 'n < size'], ['#define TOP 3\n', '']),
  },
  ignore: {
    late: swap(right.ignore, ['    for (int i = 0; i < ignored_count; i++) {\n        int at = find(different, size, ignored[i]);\n        if (at < size) counts[at] = 0; // never one of the most used\n    }\n', ''], ['        printf("%s %d\\n", different[best], counts[best]);', '        if (find(ignored, ignored_count, different[best]) == ignored_count) printf("%s %d\\n", different[best], counts[best]);']),
    gone: swap(right.ignore, ['            words++;\n', '            if (find(ignored, ignored_count, word) < ignored_count) continue;\n            words++;\n']),
    titled: swap(right.ignore, ['fgets(line, sizeof line, stdin);\n    for', 'fgets(line, sizeof line, stdin);\n    lines++;\n    for'], ['        strcpy(ignored[ignored_count++], word);', '        strcpy(ignored[ignored_count++], word);\n        strcpy(different[size], word);\n        counts[size++] = 1;\n        words++;']),
  },
  where: {
    twice: swap(right.where, ['            int seen = found_count[at];\n            if (seen == 0 || found_on[at][seen - 1] != lines) found_on', '            found_on']),
    zero: swap(right.where, ['printf(" %d", found_on[best][i])', 'printf(" %d", found_on[best][i] - 1)']),
  },
  lengths: {
    different: swap(right.lengths, ['            lengths[length]++;', '            if (counts[at] == 1) lengths[length]++;']),
    gaps: swap(right.lengths, ['        if (lengths[length] == 0) continue;\n', ''], ['    for (int length = 1; length < LONG; length++) {', '    int longest = LONG - 1;\n    while (lengths[longest] == 0) longest--;\n    for (int length = 1; length <= longest; length++) {']),
  },
  place: {
    turned: swap(right.place, ['r + 1, c + 1', 'c + 1, r + 1']),
    zero: swap(right.place, ['r + 1, c + 1', 'r, c']),
  },
  walk: {
    through: swap(right.walk, ['        if (!can_enter(grid, rows, r + down, c + right)) continue;\n', '']),
    stops: swap(right.walk, [') continue;', ') break;']),
  },
  coins: {
    again: swap(right.coins, ['        grid[r][c] = \'.\';\n', '']),
    floor: swap(right.coins, ["        if (grid[r][c] == 'o') coins++;", '        coins++;']),
  },
  door: {
    once: swap(right.door, ["if (grid[r][c] == 'k') has_key = true;\n", "if (grid[r][c] == 'k') has_key = true;\n        if (grid[r][c] == 'D') has_key = false;\n"]),
    open: swap(right.door, ['return has_key', 'return true || has_key']),
    wall: swap(right.door, ['return has_key', 'return false && has_key']),
  },
  lamp: {
    bumps: swap(right.lamp, ['        if (!can_enter', '        steps++;\n        if (!can_enter'], ['        c += right;\n        steps++;\n', '        c += right;\n']),
    last: swap(right.lamp, ["        if (grid[r][c] == 'X') {", '        if (steps == oil) {\n            end = "dark";\n            break;\n        }\n        if (grid[r][c] == \'X\') {']),
  },
  draw: {
    trail: swap(right.draw, ['    grid[r][c] = \'.\';\n    int', '    int']),
    hidden: swap(right.draw, ['    grid[r][c] = \'@\';\n', '']),
  },
}
export default slips
