import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  read: {
    stops: swap(s.read, [String.raw`if (end == text || *end != '\0') printf("Line %d: not a number\n", i);
        else good++;`, String.raw`if (end == text || *end != '\0') {
            printf("Line %d: not a number\n", i);
            break;
        }
        good++;`]),
    'from-zero': swap(s.read, ['number\\n", i)', 'number\\n", i - 1)']),
    begins: swap(s.read, [String.raw` || *end != '\0'`, '']),
  },
  check: {
    'zero-ok': swap(s.check, ['*amount <= 0', '*amount < 0']),
    'one-reason': swap(s.check, ['"not above 0"', '"not a number"']),
    begins: swap(s.check, [String.raw` || *end != '\0'`, '']),
  },
  save: {
    overwrites: swap(s.save, [String.raw`    for (int i = 0; i < good; i++) fprintf(f, "%s %d\n", names[i], amounts[i]);
    fclose(f);
`, String.raw`    fclose(f);
    for (int i = 0; i < good; i++) {
        f = fopen(path, "w");
        if (f == NULL) return 1;
        fprintf(f, "%s %d\n", names[i], amounts[i]);
        fclose(f);
    }
`]),
    'first-line': swap(s.save, ['    while (fscanf', '    if (fscanf']),
  },
  find: {
    'made-up': swap(s.find, ['%s: no file\\n', '%s: most from nobody, 0\\n']),
    'same-month': swap(
      s.find,
      ['void look_up(const char *month) {', 'void look_up(const char *wanted, const char *month) {'],
      ['no file\\n", month)', 'no file\\n", wanted)'],
      ['%d\\n", month, best_name', '%d\\n", wanted, best_name'],
      ['look_up(wanted);', 'look_up(wanted, month);'],
    ),
  },
  second: {
    order: swap(s.second, ['            second = best;\n', '']),
    twice: swap(s.second, ['mark < best && ', '']),
  },
  warmest: {
    'from-zero': swap(s.warmest, ['readings == 0 || ', '']),
    'zero-if-none': swap(s.warmest, ['puts("no readings")', 'printf("0 %d\\n", errors)']),
    'blank-too': swap(s.warmest, ['        if (strcmp(line, "\\n") == 0) continue;\n', '        if (strcmp(line, "\\n") == 0) errors++;\n        if (strcmp(line, "\\n") == 0) continue;\n']),
  },
}
export default slips
