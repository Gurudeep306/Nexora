import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  'read-imports': {
    turned: swap(s['read-imports'], ['console.log(here, "=", there)', 'console.log(there, "=", here)']),
    default: swap(s['read-imports'], ['console.log(main, "=", "default")', 'console.log(main, "=", main)']),
  },
  'sort-out': {
    whole: swap(s['sort-out'], ['parts.slice(0, a[0] === "@" ? 2 : 1).join("/")', 'a']),
    scope: swap(s['sort-out'], ['parts.slice(0, a[0] === "@" ? 2 : 1).join("/")', 'parts[0]']),
    up: swap(s['sort-out'], [' || a.startsWith("../")', '']),
  },
  'own-require': {
    again: swap(s['own-require'], ['  if (!cache[name]) {\n    const module = { exports: {} };\n    cache[name] = module;\n    files[name](module, module.exports, load);\n  }\n  return cache[name].exports;\n', '  const module = { exports: {} };\n  files[name](module, module.exports, load);\n  return module.exports;\n']),
    late: swap(s['own-require'], ['    cache[name] = module;\n    files[name](module, module.exports, load);\n', '    files[name](module, module.exports, load);\n    cache[name] = module;\n']),
    'first-object': swap(s['own-require'], ['    cache[name] = module;\n    files[name](module, module.exports, load);\n', '    cache[name] = { exports: module.exports };\n    files[name](module, module.exports, load);\n']),
  },
  'load-order': {
    'top-down': swap(s['load-order'], ['  for (const other of needs[file] ?? []) visit(other);\n  console.log(file);\n', '  console.log(file);\n  for (const other of needs[file] ?? []) visit(other);\n']),
    twice: swap(s['load-order'], ['  if (seen.has(file)) return;\n', '']),
    late: swap(s['load-order'], ['  seen.add(file);\n  for (const other of needs[file] ?? []) visit(other);\n', '  for (const other of needs[file] ?? []) visit(other);\n  seen.add(file);\n']),
  },
}
export default slips
