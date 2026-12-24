import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

const slips: PackSlips = {
  total: {
    each: swap(right.total, ['        amounts[count++] = amount;\n    }\n    printf("total %d\\n", total(amounts, count));\n', '        amounts[count++] = amount;\n        printf("total %d\\n", total(amounts, count));\n    }\n']),
    count: swap(right.total, ['    int sum = 0;\n    for (int i = 0; i < count; i++) sum += amounts[i];\n    return sum;', '    return amounts[0] > 0 ? count : 0;']),
    last: swap(right.total, ['sum += amounts[i]', 'sum = amounts[i]']),
  },
  refuse: {
    bare: swap(right.refuse, ['printf("refused %d\\n", amount)', 'printf("refused\\n")']),
    silent: swap(right.refuse, ['            printf("refused %d\\n", amount);\n', '']),
    ends: swap(right.refuse, ['continue;', 'break;']),
    counted: swap(right.refuse, ['amount);\n            continue;\n', 'amount);\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['            if (count > 0) count--;', '            for (int i = 1; i < count; i++) amounts[i - 1] = amounts[i];\n            if (count > 0) count--;']),
    all: swap(right.undo, ['if (count > 0) count--;', 'count = 0;']),
  },
  groups: {
    alphabet: swap(right.groups, ['    for (int i = 0; i < group_count; i++) {\n        printf("%s %d\\n", groups[i], sums[i]);\n    }', '    for (int n = 0; n < group_count; n++) {\n        int next = -1;\n        for (int i = 0; i < group_count; i++) {\n            if (sums[i] > 0 && (next < 0 || strcmp(groups[i], groups[next]) < 0)) next = i;\n        }\n        printf("%s %d\\n", groups[next], sums[next]);\n        sums[next] = 0;\n    }']),
    rows: swap(right.groups, ['    for (int i = 0; i < group_count; i++) {\n        printf("%s %d\\n", groups[i], sums[i]);', '    for (int i = 0; i < count; i++) {\n        printf("%s %d\\n", names[i], amounts[i]);']),
    newest: swap(right.groups, ['sums[at] += amounts[i]', 'sums[at] = amounts[i]']),
  },
  order: {
    name: swap(right.order, ['        int best = largest(sums, group_count);', '        int best = -1;\n        for (int k = 0; k < group_count; k++) {\n            if (sums[k] > 0 && (best < 0 || strcmp(groups[k], groups[best]) < 0)) best = k;\n        }'], ['int largest(const int sums[], int count) {\n    int best = 0;\n    for (int i = 1; i < count; i++) {\n        if (sums[i] > sums[best]) best = i;\n    }\n    return best;\n}\n\n', '']),
    small: swap(right.order, ['sums[i] > sums[best]', 'sums[i] < sums[best]'], ['sums[best] = 0; // printed', 'sums[best] = 1000000; // printed']),
    equal: swap(right.order, ['sums[i] > sums[best]', 'sums[i] >= sums[best]']),
    single: swap(right.order, ['        sums[at] += amounts[i];', '        sums[at] += amounts[i];\n        if (amounts[i] > most[at]) most[at] = amounts[i];'], ['    int sums[MOST] = {0};', '    int sums[MOST] = {0};\n    int most[MOST] = {0};'], ['largest(sums, group_count)', 'largest(most, group_count)'], ['sums[best] = 0; // printed', 'most[best] = 0; // printed']),
  },
  limits: {
    nolimit: swap(right.limits, ['    int limits[MOST];', '    int limits[MOST] = {0};'], ['at < limit_count && sums[best]', 'sums[best]']),
    at: swap(right.limits, ['sums[best] > limits[at]', 'sums[best] >= limits[at]']),
    first: swap(right.limits, ['            if (at == limit_count) strcpy(limited[limit_count++], name);\n            limits[at] = amount;', '            if (at < limit_count) continue;\n            strcpy(limited[limit_count++], name);\n            limits[at] = amount;']),
    shared: swap(right.limits, ['find(limited, limit_count, groups[best])', 'limit_count - 1']),
    newest: swap(right.limits, ['        if (at < limit_count && sums[best] > limits[at]) {\n            printf(" over by %d", sums[best] - limits[at]);', '        int last = 0;\n        for (int k = 0; k < count; k++) {\n            if (strcmp(names[k], groups[best]) == 0) last = amounts[k];\n        }\n        if (at < limit_count && last > limits[at]) {\n            printf(" over by %d", last - limits[at]);']),
  },
  count: {
    extra: swap(right.count, ['int lines = 0;', 'int lines = 1;']),
    letters: swap(right.count, ['        for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {\n            words++;\n        }', '        words += (int)strcspn(line, "\\n");'], ['#define SPACE " \\t\\n"\n', '']),
    spaces: swap(right.count, ['        for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {\n            words++;', '        words++;\n        for (int i = 0; line[i] != \'\\0\'; i++) {\n            if (line[i] == \' \') words++;'], ['#include <string.h>\n', ''], ['#define SPACE " \\t\\n"\n', '']),
    empty: swap(right.count, ['        lines++;', '        if (line[0] == \'\\n\') continue;\n        lines++;']),
  },
  clean: {
    digits: swap(right.clean, ['isalpha(', 'isalnum(']),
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
    one: swap(right.ignore, ['        strcpy(ignored[ignored_count++], word);', '        strcpy(ignored[ignored_count++], word);\n        break;']),
    part: swap(right.ignore, ['        int at = find(different, size, ignored[i]);\n        if (at < size) counts[at] = 0; // never one of the most used', '        for (int at = 0; at < size; at++) {\n            if (strstr(ignored[i], different[at])) counts[at] = 0;\n        }']),
  },
  where: {
    first: swap(right.where, ['seen == 0 || found_on[at][seen - 1] != lines', 'seen == 0']),
    last: swap(right.where, ['            int seen = found_count[at];\n            if (seen == 0 || found_on[at][seen - 1] != lines) found_on[at][found_count[at]++] = lines;', '            found_on[at][0] = lines;\n            found_count[at] = 1;']),
    twice: swap(right.where, ['            int seen = found_count[at];\n            if (seen == 0 || found_on[at][seen - 1] != lines) found_on', '            found_on']),
    zero: swap(right.where, ['printf(" %d", found_on[best][i])', 'printf(" %d", found_on[best][i] - 1)']),
  },
  lengths: {
    number: swap(right.lengths, ['        printf("%d ", length);\n        for (int i = 0; i < lengths[length]; i++) printf("#");\n        printf("\\n");', '        printf("%d %d\\n", length, lengths[length]);']),
    different: swap(right.lengths, ['            lengths[length]++;', '            if (counts[at] == 1) lengths[length]++;']),
    gaps: swap(right.lengths, ['        if (lengths[length] == 0) continue;\n', ''], ['    for (int length = 1; length < LONG; length++) {', '    int longest = LONG - 1;\n    while (lengths[longest] == 0) longest--;\n    for (int length = 1; length <= longest; length++) {']),
  },
  place: {
    turned: swap(right.place, ['r + 1, c + 1', 'c + 1, r + 1']),
    zero: swap(right.place, ['r + 1, c + 1', 'r, c']),
  },
  walk: {
    updown: swap(right.walk, ['{-1, 0, 1, 0}', '{1, 0, -1, 0}']),
    through: swap(right.walk, ['        if (!can_enter(grid, rows, r + down, c + right)) continue;\n', '']),
    stops: swap(right.walk, [') continue;', ') break;']),
    edges: swap(right.walk, ['    if (r < 0 || r == rows || c < 0 || grid[r][c] == \'\\0\') return 0;', '    if (r < 0 || c < 0) return 1;\n    if (r == rows || grid[r][c] == \'\\0\') return 0;']),
  },
  coins: {
    all: swap(right.coins, ['        if (grid[r][c] == \'o\') coins++;\n', ''], ['    int coins = 0;\n', '    int coins = 0;\n    for (int i = 0; i < rows; i++) {\n        for (int k = 0; grid[i][k] != \'\\0\'; k++) coins += grid[i][k] == \'o\';\n    }\n']),
    again: swap(right.coins, ['        grid[r][c] = \'.\';\n', '']),
    floor: swap(right.coins, ["        if (grid[r][c] == 'o') coins++;", '        coins++;']),
  },
  door: {
    once: swap(right.door, ["if (grid[r][c] == 'k') has_key = true;\n", "if (grid[r][c] == 'k') has_key = true;\n        if (grid[r][c] == 'D') has_key = false;\n"]),
    open: swap(right.door, ['return has_key', 'return true || has_key']),
    wall: swap(right.door, ['return has_key', 'return false && has_key']),
  },
  lamp: {
    after: swap(right.lamp, ['            end = "dark";\n            break;\n', '            end = "dark";\n']),
    late: swap(right.lamp, ['        if (steps == oil) {\n            end = "dark";\n            break;\n        }\n', ''], ['    for (int i = 0; moves[i] != \'\\0\'; i++) {\n', '    for (int i = 0; moves[i] != \'\\0\'; i++) {\n        if (steps == oil) {\n            end = "dark";\n            break;\n        }\n']),
    bumps: swap(right.lamp, ['        if (!can_enter', '        steps++;\n        if (!can_enter'], ['        c += right;\n        steps++;\n', '        c += right;\n']),
    last: swap(right.lamp, ["        if (grid[r][c] == 'X') {", '        if (steps == oil) {\n            end = "dark";\n            break;\n        }\n        if (grid[r][c] == \'X\') {']),
  },
  draw: {
    old: swap(right.draw, ['    grid[r][c] = \'.\';\n    int coins', '    char start[SIDE][SIDE];\n    memcpy(start, grid, sizeof grid);\n    grid[r][c] = \'.\';\n    int coins'], ['printf("%s\\n", grid[i])', 'printf("%s\\n", start[i])']),
    trail: swap(right.draw, ['    grid[r][c] = \'.\';\n    int', '    int']),
    hidden: swap(right.draw, ['    grid[r][c] = \'@\';\n', '']),
  },
}
export default slips
