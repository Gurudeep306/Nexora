import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  read: {
    stops: swap(s.read, ['": not a number");\n', '": not a number");\n                break;\n']),
    'from-zero': swap(s.read, ['"Line " + i', '"Line " + (i - 1)']),
  },
  check: {
    'zero-ok': swap(s.check, ['amount <= 0', 'amount < 0']),
    'one-reason': swap(s.check, ['"not above 0"', '"not a number"']),
  },
  save: {
    overwrites: swap(s.save, ['        try (BufferedWriter out = Files.newBufferedWriter(path)) {\n            for (String line : good) out.write(line + "\\n");\n        }', '        for (String line : good) {\n            try (BufferedWriter out = Files.newBufferedWriter(path)) {\n                out.write(line + "\\n");\n            }\n        }']),
    'first-line': swap(s.save, ['line.split(" ")[1]);\n', 'line.split(" ")[1]);\n            break;\n']),
  },
  find: {
    'made-up': swap(s.find, ['": no file"', '": most from nobody, 0"']),
    'same-month': swap(s.find, ['most(wanted)', 'most(month)']),
  },
  second: {
    order: swap(s.second, ['                second = best;\n', '']),
    twice: swap(s.second, ['mark < best && ', '']),
  },
  warmest: {
    'from-zero': swap(s.warmest, ['Integer.MIN_VALUE', '0']),
    'zero-if-none': swap(s.warmest, ['System.out.println("no readings")', 'System.out.println("0 " + errors)']),
    'blank-too': swap(s.warmest, ['            if (line.isEmpty()) continue;\n', '']),
  },
}
export default slips
