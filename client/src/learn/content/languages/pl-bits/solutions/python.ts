import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
lamps = 0b100101
print(lamps)
`,
  changed: prog`
before = 29
after = 23
print(before ^ after)
`,
  power: prog`
print(1 << 10)
`,
  'switch-off': prog`
lights = 13
print(lights & ~8)
`,
  pack: prog`
r = 255
g = 136
b = 0
print((r << 16) | (g << 8) | b)
`,
}
export default solutions
