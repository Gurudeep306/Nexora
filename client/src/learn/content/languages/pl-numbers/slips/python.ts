import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

const slips: PackSlips = {
  chain: {
    rounded: prog`
# This part reads n.
n = int(input())

print(int(3.0 ** n))
`,
    times: prog`
# This part reads n.
n = int(input())

print(3 * n)
`,
  },
  hours: {
    swapped: prog`
# This part reads minutes.
minutes = int(input())

print(minutes % 60, minutes // 60)
`,
    all: prog`
# This part reads minutes.
minutes = int(input())

print(minutes // 60, minutes)
`,
  },
  average: {
    part: prog`
# This part reads a, b and c.
a, b, c = map(float, input().split())

print(f"{a + b + c / 3:.1f}")
`,
    two: prog`
# This part reads a, b and c.
a, b, c = map(float, input().split())

print(f"{(a + b + c) / 3:.2f}")
`,
  },
  'two-orders': {
    books: prog`
# This part reads price and delivery.
price, delivery = map(int, input().split())

print(price * 3 * 2 + delivery)
`,
    one: prog`
# This part reads price and delivery.
price, delivery = map(int, input().split())

print(price * 3 + delivery)
`,
  },
  percent: {
    early: prog`
# This part reads right and total.
right, total = map(int, input().split())

print(right // total * 100)
`,
    upside: prog`
# This part reads right and total.
right, total = map(int, input().split())

print(total * 100 // right)
`,
  },
}
export default slips
