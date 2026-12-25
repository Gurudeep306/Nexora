import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  again: {
    'goes-on': swap(s.again, ['    answered = true;\n    break;', '    answered = true;']),
    'made-zero': swap(s.again, ['    console.log("again");', '    console.log("0 tickets");\n    answered = true;\n    break;']),
    'still-nobody': swap(s.again, ['if (!answered) {\n  console.log("nobody answered");\n}', 'console.log("nobody answered");']),
    'half-number': swap(s.again, ['Number(text);', 'parseInt(text, 10);']),
  },
  seat: {
    'seat-zero': swap(s.seat, ['(seat < 1', '(seat < 0']),
    'not-marked': swap(s.seat, ['  }\n  taken[seat] = true;', '  }']),
    'one-reason': swap(s.seat, ['Error("already taken");', 'Error("no such seat");']),
  },
  clock: {
    'no-limits': swap(s.clock, ['  const m = toInt(text.slice(colon + 1));\n  if (h < 0 || h > 23 || m < 0 || m > 59) {\n    throw new Error("not on the clock");\n  }', '  const m = toInt(text.slice(colon + 1));']),
    'one-too-many': swap(s.clock, ['23 || m < 0 || m > 59)', '24 || m < 0 || m > 60)']),
  },
  group: {
    'half-paid': swap(s.group, ['    let left = box;', ''], ['> left)', '> box)'], ['      left -= amount;\n    }\n    box = left;', '      box -= amount;\n    }']),
    skipped: swap(s.group, ['    for (const word of words) {', '    for (const word of words) {\n      if (Number.isNaN(Number(word))) continue;']),
    'gives-up': swap(s.group, ['    console.log("refused");', '    console.log("refused");\n    break;']),
  },
}
export default slips
