import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/python'

const slips: PackSlips = {
  apples: {
    replace: prog`
# This part reads apples.
apples = int(input())

print(apples)
apples = 5
print(apples)
`,
    early: prog`
# This part reads apples.
apples = int(input())

apples = apples + 5
print(apples)
print(apples)
`,
    lost: prog`
# This part reads apples.
apples = int(input())

print(apples)
apples + 5
print(apples)
`,
    'one-line': swap(solutions.apples, ['print(apples)\napples = ', 'apples = ']),
  },
  rotate: {
    lost: prog`
# This part reads a, b and c.
a, b, c = map(int, input().split())

a = b
b = c
c = a
print(a, b, c)
`,
    right: prog`
# This part reads a, b and c.
a, b, c = map(int, input().split())

temp = c
c = b
b = a
a = temp
print(a, b, c)
`,
    ends: swap(solutions.rotate, ['a = b\nb = c\n', 'a = c\n']),
  },
  'half-rupee': {
    half: prog`
# This part reads price.
price = float(input())

higher = price / 2
print(higher)
`,
    alone: prog`
# This part reads price.
price = float(input())

higher = 0.5
print(higher)
`,
  },
  'bigger-bus': {
    first: prog`
SEATS = 40
# This part reads buses.
buses = int(input())

print(50)
print(SEATS * 2)
print(SEATS * buses)
`,
    last: prog`
SEATS = 40
# This part reads buses.
buses = int(input())

print(SEATS)
print(SEATS * 2)
print(50 * buses)
`,
  },
  room: {
    length: prog`
# This part reads length and width.
length, width = map(int, input().split())

print(length * width)
print(2 * length + width)
`,
    two: prog`
# This part reads length and width.
length, width = map(int, input().split())

print(length * width)
print(length + width)
`,
  },
}
export default slips
