import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  lock: {
    'never-locks': swap(s.lock, ['=== 3)', '=== -1)']),
    'no-restart': swap(s.lock, ['  if (number === code) {\n    tries = 0;', '  if (number === code) {']),
    'too-soon': swap(s.lock, ['"wrong";', 'tries === 3 ? "locked" : "wrong";']),
  },
  clash: {
    'same-module': swap(s.clash, ['if (owner.get(name) !== module) {', '{']),
    'each-time': swap(s.clash, ['    clash.add(name);', '    clash.add(name);\n    console.log(name);'], ['\nfor (const name of owner.keys()) {\n  if (clash.has(name)) console.log(name);\n}', '']),
  },
  newer: {
    'as-text': swap(s.newer, ['  const x = a.split(".").map(Number);\n  const y = b.split(".").map(Number);\n  for (let i = 0; i < 3; i++) {\n    if (x[i] !== y[i]) {\n      return x[i] - y[i];\n    }\n  }\n  return 0;', '  return a > b ? 1 : a < b ? -1 : 0;']),
    'last-part': swap(s.newer, ['function compare(a, b) {', 'function compare(a, b) {\n  let last = 0;'], ['   return', '   last ='], ['return 0;', 'return last;']),
    'no-dots': swap(s.newer, ['  const x = a.split(".").map(Number);\n  const y = b.split(".").map(Number);\n  for (let i = 0; i < 3; i++) {\n    if (x[i] !== y[i]) {\n      return x[i] - y[i];\n    }\n  }\n  return 0;', '  return Number(a.replaceAll(".", "")) - Number(b.replaceAll(".", ""));']),
  },
  'load-order': {
    'itself-first': swap(s['load-order'], ['  }\n  for (const other of needs.get(name) ?? []) {\n    load(other);\n  }\n  console.log(name);\n  loaded.add(name);', '  }\n  console.log(name);\n  loaded.add(name);\n  for (const other of needs.get(name) ?? []) {\n    load(other);\n  }']),
    twice: swap(s['load-order'], ['  console.log(name);\n  loaded.add(name);', '  console.log(name);']),
    'one-step': swap(s['load-order'], ['load(other);', 'console.log(other);']),
  },
}
export default slips
