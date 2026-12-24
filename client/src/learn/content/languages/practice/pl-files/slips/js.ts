import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  'on-top': {
    below: swap(s['on-top'], ['fresh + "\\n" + old);', 'old + fresh + "\\n");']),
    'old-gone': swap(s['on-top'], ['"\\n" +', '"\\n" ||']),
  },
  settings: {
    'first-one': swap(s.settings, ['    value = line.slice(name.length + 1);', '    value = line.slice(name.length + 1);\n    break;']),
    inside: swap(s.settings, ['  if (line.startsWith(name + "=")) {\n    value = line.slice(name.length + 1);', '  if (line.includes(name + "=")) {\n    value = line.split(name + "=")[1];']),
    'whole-line': swap(s.settings, ['line.slice(name.length + 1);', 'line;']),
  },
  unpaid: {
    'turned-round': swap(s.unpaid, ['(!paid.has(name))', '(paid.has(name))']),
    'same-line': swap(s.unpaid, ['const paid = new Set(fs.readFileSync("paid.txt", "utf8").split("\\n"));\nlet missing = 0;\nfor (const name of fs.readFileSync("class.txt", "utf8").trimEnd().split("\\n")) {\n  if (!paid.has(name)) {', 'const paid = fs.readFileSync("paid.txt", "utf8").split("\\n");\nlet missing = 0;\nlet place = 0;\nfor (const name of fs.readFileSync("class.txt", "utf8").trimEnd().split("\\n")) {\n  const same = paid[place] === name;\n  place++;\n  if (!same) {']),
    'part-of-name': swap(s.unpaid, ['new Set(fs.readFileSync("paid.txt", "utf8").split("\\n"))', 'fs.readFileSync("paid.txt", "utf8")'], ['paid.has(name)', 'paid.includes(name)']),
  },
  chat: {
    'last-lost': swap(s.chat, ['  if (line.includes(": ")) {', '  if (line.includes(": ")) {\n    if (count > most) {\n      most = count;\n      best = name;\n    }'], ['  count++;\n  if (count > most) {\n    most = count;\n    best = name;\n  }', '  count++;']),
    'last-tie': swap(s.chat, ['(count >', '(count >=']),
    'no-restart': swap(s.chat, ['    name = line.split(": ")[0];\n    count = 0;', '    name = line.split(": ")[0];']),
    'any-colon': swap(s.chat, ['  if (line.includes(": ")) {\n    name = line.split(": ")[0];', '  if (line.includes(":")) {\n    name = line.split(":")[0];']),
  },
}
export default slips
