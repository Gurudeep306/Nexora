import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  again: {
    'goes-on': swap(s.again, ['            answered = true;\n            break;', '            answered = true;']),
    'made-zero': swap(s.again, ['            std::cout << "again\\n";', '            std::cout << "0 tickets\\n";\n            answered = true;\n            break;']),
    'still-nobody': swap(s.again, ['    if (!answered) {\n        std::cout << "nobody answered\\n";\n    }', '    std::cout << (answered ? "nobody answered\\n" : "nobody answered\\n");']),
    'half-number': swap(s.again, ['to_int(word);', 'std::stoi(word);']),
  },
  seat: {
    'seat-zero': swap(s.seat, ['(seat < 1', '(seat < 0']),
    'not-marked': swap(s.seat, ['    }\n    taken[seat] = true;', '    }']),
    'one-reason': swap(s.seat, ['std::invalid_argument("already taken");', 'std::invalid_argument("no such seat");']),
  },
  clock: {
    'no-limits': swap(s.clock, ['    int m = to_int(text.substr(colon + 1));\n    if (h < 0 || h > 23 || m < 0 || m > 59) {\n        throw std::invalid_argument("not on the clock");\n    }', '    int m = to_int(text.substr(colon + 1));']),
    'one-too-many': swap(s.clock, ['23 || m < 0 || m > 59)', '24 || m < 0 || m > 60)']),
  },
  group: {
    'half-paid': swap(s.group, ['int left', 'int &left'], ['            }\n            box = left;', '            }']),
    skipped: swap(s.group, ['                int amount = to_int(word);', '                int amount = 0;\n                try { amount = to_int(word); } catch (const std::invalid_argument &) { continue; }']),
    'gives-up': swap(s.group, ['            std::cout << "refused\\n";', '            std::cout << "refused\\n";\n            break;']),
  },
}
export default slips
