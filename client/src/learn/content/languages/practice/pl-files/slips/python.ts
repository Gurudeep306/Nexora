import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  'on-top': {
    below: swap(s['on-top'], ['    f.write(fresh + "\\n")\n    f.write(old)', '    f.write(old)\n    f.write(fresh + "\\n")']),
    'old-gone': swap(s['on-top'], ['    f.write(fresh + "\\n")\n    f.write(old)', '    f.write(fresh + "\\n")']),
  },
  settings: {
    'first-one': swap(s.settings, ['            value = line.strip().removeprefix(name + "=")', '            value = line.strip().removeprefix(name + "=")\n            break']),
    inside: swap(s.settings, ['        if line.startswith(name + "="):\n            value = line.strip().removeprefix(name + "=")', '        if name + "=" in line:\n            value = line.strip().split(name + "=")[1]']),
    'whole-line': swap(s.settings, ['line.strip().removeprefix(name + "=")', 'line.strip()']),
  },
  unpaid: {
    'turned-round': swap(s.unpaid, ['not in', 'in']),
    'same-line': swap(s.unpaid, ['{line.strip() for line in f}', '[line.strip() for line in f]'], ['missing = 0', 'missing = 0\nplace = 0'], ['        if name not in paid:', '        same = place < len(paid) and paid[place] == name\n        place += 1\n        if not same:']),
    'part-of-name': swap(s.unpaid, ['{line.strip() for line in f}', 'f.read()']),
  },
  chat: {
    'last-lost': swap(s.chat, ['        if ": " in line:', '        if ": " in line:\n            if count > most:\n                most = count\n                best = name'], ['        count += 1\n        if count > most:\n            most = count\n            best = name', '        count += 1']),
    'last-tie': swap(s.chat, ['count >', 'count >=']),
    'no-restart': swap(s.chat, ['            name = line.split(": ")[0]\n            count = 0', '            name = line.split(": ")[0]']),
    'any-colon': swap(s.chat, ['        if ": " in line:\n            name = line.split(": ")[0]', '        if ":" in line:\n            name = line.split(":")[0]']),
  },
}
export default slips
