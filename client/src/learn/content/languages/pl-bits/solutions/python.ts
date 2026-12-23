import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
# This part reads today.
today = int(input())

code = 0b100101
print(code + today)
`,
  changed: prog`
# This part reads before and after.
before, after = map(int, input().split())

print(before ^ after)
`,
  power: prog`
# This part reads n.
n = int(input())

print(1 << n)
`,
  'switch-off': prog`
# This part reads lights.
lights = int(input())

print(lights & ~8)
`,
  pack: prog`
# This part reads r, g and b.
r, g, b = map(int, input().split())

print((r << 16) | (g << 8) | b)
`,
}
export default solutions
