import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  again: {
    'goes-on': swap(s.again, ['n && !answered;', 'n;']),
    'made-zero': swap(s.again, ['        if (to_int(words[i], &tickets)) {\n            printf("%d tickets\\n", tickets);\n            answered = true;\n        } else {\n            printf("again\\n");\n        }', '        to_int(words[i], &tickets);\n        printf("%d tickets\\n", tickets);\n        answered = true;']),
    'still-nobody': swap(s.again, ['    if (!answered) {\n        printf("nobody answered\\n");\n    }', '    printf("nobody answered\\n");']),
    'half-number': swap(s.again, ['(to_int(words[i], &tickets))', '(sscanf(words[i], "%d", &tickets) == 1)']),
  },
  seat: {
    'seat-zero': swap(s.seat, ['(seat < 1', '(seat < 0']),
    'not-marked': swap(s.seat, ['    }\n    taken[seat] = true;', '    }']),
    'one-reason': swap(s.seat, ['"already taken";', '"no such seat";']),
  },
  clock: {
    'no-limits': swap(s.clock, ['    }\n    if (h < 0 || h > 23 || m < 0 || m > 59) {\n        return -1;\n    }', '    }']),
    'one-too-many': swap(s.clock, ['23 || m < 0 || m > 59)', '24 || m < 0 || m > 60)']),
  },
  group: {
    'half-paid': swap(s.group, ['        if (fine) {\n            box = left;', '        box = left;\n        if (fine) {']),
    skipped: swap(s.group, ['            if (!to_int(words[i], &amount) || amount > left) {', '            if (!to_int(words[i], &amount)) continue;\n            if (amount > left) {']),
    'gives-up': swap(s.group, ['            printf("refused\\n");', '            printf("refused\\n");\n            break;']),
  },
}
export default slips
