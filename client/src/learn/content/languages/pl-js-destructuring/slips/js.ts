import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  route: {
    'last-too': swap(s.route, ['others.pop()', 'others.at(-1)']),
    second: swap(s.route, ['others.pop()', 'others.shift()']),
    'no-direct': swap(s.route, [' || "direct"', '']),
  },
  label: {
    crash: swap(s.label, ['{ city = "Pune" } = {} }', '{ city = "Pune" } }']),
    undefined: swap(s.label, ['city = "Pune"', 'city']),
  },
  cart: {
    shared: swap(s.cart, ['  return cart.map((item) =>\n    item.name === name ? { ...item, qty: item.qty + 1 } : item,\n  );', '  const next = [...cart];\n  next.find((item) => item.name === name).qty++;\n  return next;']),
    twice: swap(s.cart, ['  if (!cart.some((item) => item.name === name)) {\n    return [...cart, { name, qty: 1 }];\n  }\n', '  return [...cart, { name, qty: 1 }];\n']),
    order: swap(s.cart, ['{ ...item, qty: item.qty + 1 }', '{ qty: item.qty + 1, ...item }']),
  },
  line: {
    'no-empty': swap(s.line, [' } = {})', ' })']),
    inside: swap(s.line, ['char.repeat(length)', 'char.repeat(length - 2 * ends.length)']),
  },
}
export default slips
