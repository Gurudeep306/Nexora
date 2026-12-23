import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
# This part reads apples.
apples = int(input())

print(apples)
apples = apples + 5
print(apples)
`,
  rotate: prog`
# This part reads a, b and c.
a, b, c = map(int, input().split())

temp = a
a = b
b = c
c = temp
print(a, b, c)
`,
  'half-rupee': prog`
# This part reads price.
price = float(input())

higher = price + 0.5
print(higher)
`,
  'bigger-bus': prog`
SEATS = 50
# This part reads buses.
buses = int(input())

print(SEATS)
print(SEATS * 2)
print(SEATS * buses)
`,
  room: prog`
# This part reads length and width.
length, width = map(int, input().split())

print(length * width)
print(2 * (length + width))
`,
}
export default solutions
