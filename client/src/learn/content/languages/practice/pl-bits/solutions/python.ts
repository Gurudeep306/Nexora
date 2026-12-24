import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'both-free': prog`
# This part reads a and b.
a, b = map(int, input().split())

print(a & b)
`,
  press: prog`
# This part reads lamps.
lamps = int(input())

print(lamps ^ 4)
`,
  boxes: prog`
# This part reads n and k.
n, k = map(int, input().split())

box = 1 << k
print(n // box, n % box)
`,
  'red-blue': prog`
# This part reads colour.
colour = int(input())

red = colour >> 16 & 255
green = colour >> 8 & 255
blue = colour & 255
print(blue << 16 | green << 8 | red)
`,
}
export default solutions
