import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  again: {
    'goes-on': swap(s.again, ['                answered = true;\n                break;', '                answered = true;']),
    'made-zero': swap(s.again, ['                System.out.println("again");', '                System.out.println("0 tickets");\n                answered = true;\n                break;']),
    'still-nobody': swap(s.again, ['        if (!answered) {\n            System.out.println("nobody answered");\n        }', '        System.out.println("nobody answered");']),
  },
  seat: {
    'seat-zero': swap(s.seat, ['(seat < 1', '(seat < 0']),
    'not-marked': swap(s.seat, ['        }\n        taken[seat] = true;', '        }']),
    'one-reason': swap(s.seat, ['IllegalArgumentException("already taken");', 'IllegalArgumentException("no such seat");']),
  },
  clock: {
    'no-limits': swap(s.clock, ['        int m = Integer.parseInt(text.substring(colon + 1));\n        if (h < 0 || h > 23 || m < 0 || m > 59) {\n            throw new IllegalArgumentException("not on the clock");\n        }', '        int m = Integer.parseInt(text.substring(colon + 1));']),
    'one-too-many': swap(s.clock, ['23 || m < 0 || m > 59)', '24 || m < 0 || m > 60)']),
  },
  group: {
    'half-paid': swap(s.group, ['                int left = box;', ''], ['> left)', '> box)'], ['                    left -= amount;\n                }\n                box = left;', '                    box -= amount;\n                }']),
    skipped: swap(s.group, ['                for (String word : words) {', '                for (String word : words) {\n                    if (!word.matches("[0-9]+")) continue;']),
    'gives-up': swap(s.group, ['                System.out.println("refused");', '                System.out.println("refused");\n                break;']),
  },
}
export default slips
