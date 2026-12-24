import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  'on-top': {
    below: swap(s['on-top'], ['        lines.add(fresh);\n        lines.addAll(old);', '        lines.addAll(old);\n        lines.add(fresh);']),
    'old-gone': swap(s['on-top'], ['        lines.add(fresh);\n        lines.addAll(old);', '        lines.add(fresh);']),
  },
  settings: {
    'first-one': swap(s.settings, ['                value = line.substring(name.length() + 1);', '                value = line.substring(name.length() + 1);\n                break;']),
    inside: swap(s.settings, ['            if (line.startsWith(name + "=")) {\n                value = line.substring(name.length() + 1);', '            if (line.contains(name + "=")) {\n                value = line.substring(line.indexOf(name + "=") + name.length() + 1);']),
    'whole-line': swap(s.settings, ['line.substring(name.length() + 1);', 'line;']),
  },
  unpaid: {
    'turned-round': swap(s.unpaid, ['(!paid.contains(name))', '(paid.contains(name))']),
    'same-line': swap(s.unpaid, ['import java.util.HashSet;', 'import java.util.HashSet;\nimport java.util.List;'], ['        Set<String> paid = new HashSet<>(Files.readAllLines(Path.of("paid.txt")));\n        int missing = 0;\n        for (String name : Files.readAllLines(Path.of("class.txt"))) {\n            if (!paid.contains(name)) {', '        List<String> paid = Files.readAllLines(Path.of("paid.txt"));\n        int missing = 0;\n        int place = 0;\n        for (String name : Files.readAllLines(Path.of("class.txt"))) {\n            boolean same = place < paid.size() && paid.get(place).equals(name);\n            place++;\n            if (!same) {']),
    'part-of-name': swap(s.unpaid, ['import java.util.HashSet;\n', ''], ['import java.util.Set;\n', ''], ['Set<String> paid = new HashSet<>(Files.readAllLines(Path.of("paid.txt")));', 'String paid = Files.readString(Path.of("paid.txt"));']),
  },
  chat: {
    'last-lost': swap(s.chat, ['            if (colon != -1) {', '            if (colon != -1) {\n                if (count > most) {\n                    most = count;\n                    best = name;\n                }'], ['            count++;\n            if (count > most) {\n                most = count;\n                best = name;\n            }', '            count++;']),
    'last-tie': swap(s.chat, ['(count >', '(count >=']),
    'no-restart': swap(s.chat, ['                name = line.substring(0, colon);\n                count = 0;', '                name = line.substring(0, colon);']),
    'any-colon': swap(s.chat, ['line.indexOf(": ");', 'line.indexOf(":");']),
  },
}
export default slips
