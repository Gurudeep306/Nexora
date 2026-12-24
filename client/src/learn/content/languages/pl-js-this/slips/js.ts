import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  chain: {
    nothing: swap(s.chain, ['    this.value = n;\n    return this;\n', '    this.value = n;\n']),
    number: swap(s.chain, ['    this.value = n;\n    return this;\n', '    this.value = n;\n    return this.value;\n']),
    'goes-on': swap(s.chain, ['this.value = n;', 'this.value += n;']),
  },
  tie: {
    'at-once': swap(s.tie, ['(...args) => f.call(obj, ...args)', 'f.call(obj)']),
    bare: swap(s.tie, ['f.call(obj, ...args)', 'f(...args)']),
    copy: swap(s.tie, ['  return (...args) => f.call(obj, ...args);', '  const mine = { ...obj };\n  return (...args) => f.call(mine, ...args);']),
  },
  bill: {
    plain: swap(s.bill, ['(sum, w) => sum + this.prices[w] + this.tip', 'function (sum, w) { return sum + this.prices[w] + this.tip; }']),
    'one-tip': swap(s.bill, ['this.prices[w] + this.tip, 0', 'this.prices[w], this.tip']),
    sugar: swap(s.bill, ['      .filter((w) => w in this.prices)\n', '']),
  },
  button: {
    bare: swap(s.button, ['f.call(this, x)', 'f(x)']),
    one: swap(s.button, ['this.handlers.push(f)', 'this.handlers = [f]']),
    'no-x': swap(s.button, ['f.call(this, x)', 'f.call(this)']),
  },
}
export default slips
