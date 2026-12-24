import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  find: {
    in: swap(s.find, ['Object.hasOwn(now, key)', 'key in now']),
    null: swap(s.find, ['now !== null', 'true']),
    one: swap(s.find, ['let n = 0', 'let n = 1']),
  },
  scopes: {
    plain: swap(s.scopes, ['let now = Object.create(null)', 'let now = {}']),
    stays: swap(s.scopes, ['  if (what === "close") now = Object.getPrototypeOf(now);\n', '']),
    alone: swap(s.scopes, ['now = Object.create(now)', 'now = Object.create(null)']),
  },
  build: {
    plain: swap(s.build, ['Object.create(F.prototype)', '{}']),
    bare: swap(s.build, ['F.call(o, ...args)', 'F(...args)']),
    gone: swap(s.build, ['  return o;\n', '']),
  },
  'is-a': {
    'one-step': swap(s['is-a'], ['  let p = Object.getPrototypeOf(o);\n  while (p !== null) {\n    if (p === F.prototype) return true;\n    p = Object.getPrototypeOf(p);\n  }\n  return false;', '  return Object.getPrototypeOf(o) === F.prototype;']),
    null: swap(s['is-a'], ['p !== null', 'true']),
  },
}
export default slips
