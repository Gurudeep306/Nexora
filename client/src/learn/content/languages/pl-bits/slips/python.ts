import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/python'

const slips: PackSlips = {
  lamps: {
    decimal: prog`
# This part reads today.
today = int(input())

code = 100101
print(today + code)
`,
    reversed: prog`
# This part reads today.
today = int(input())

code = 0b101001
print(code + today)
`,
    alone: swap(solutions.lamps, ['code + today', 'code']),
  },
  changed: {
    or: prog`
# This part reads before and after.
before, after = map(int, input().split())

print(before | after)
`,
    minus: prog`
# This part reads before and after.
before, after = map(int, input().split())

print(before - after)
`,
  },
  power: {
    two: prog`
# This part reads n.
n = int(input())

print(2 << n)
`,
    turned: prog`
# This part reads n.
n = int(input())

print(n << 1)
`,
  },
  'switch-off': {
    ask: prog`
# This part reads lights.
lights = int(input())

print(lights & 8)
`,
    minus: prog`
# This part reads lights.
lights = int(input())

print(lights - 8)
`,
    on: prog`
# This part reads lights.
lights = int(input())

print(lights | 8)
`,
    turn: swap(solutions['switch-off'], ['& ~8', '^ 8']),
  },
  pack: {
    mirrored: prog`
# This part reads r, g and b.
r, g, b = map(int, input().split())

print((b << 16) | (g << 8) | r)
`,
    narrow: prog`
# This part reads r, g and b.
r, g, b = map(int, input().split())

print((r << 8) | (g << 4) | b)
`,
  },
}
export default slips
