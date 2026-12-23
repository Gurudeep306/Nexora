import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/python'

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
    cube: swap(solutions.chain, ['3 ** n', 'n ** 3']),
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
    slash: swap(solutions.hours, ['minutes // 60', 'minutes / 60']),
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
    digits: swap(solutions.average, ['f"{(a + b + c) / 3:.1f}"', '(a + b + c) / 3']),
    whole: swap(solutions.average, [':.1f', ':.0f']),
    cut: swap(solutions.average, ['/ 3', '// 3']),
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
    decimal: swap(solutions.percent, ['right * 100 // total', 'right * 100 / total']),
    late: swap(solutions.percent, ['right * 100 // total', 'right / total * 100']),
  },
}
export default slips
