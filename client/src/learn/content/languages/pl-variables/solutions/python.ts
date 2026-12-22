import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
apples = 7
print(apples)
apples = apples + 5
print(apples)
`,
  rotate: prog`
a = 1
b = 2
c = 3
temp = a
a = b
b = c
c = temp
print(a, b, c)
`,
  'half-rupee': prog`
price = 99.5
print(price)
`,
  'bigger-bus': prog`
SEATS = 50
print(SEATS)
print(SEATS * 2)
print(SEATS * 7)
`,
  room: prog`
length = 12
width = 5
print(length * width)
print(2 * (length + width))
`,
}
export default solutions
