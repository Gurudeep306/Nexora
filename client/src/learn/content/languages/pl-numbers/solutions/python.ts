import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  hours: prog`
# This part reads minutes.
minutes = int(input())

print(minutes // 60, minutes % 60)
`,
  average: prog`
# This part reads a, b and c.
a, b, c = map(float, input().split())

print(f"{(a + b + c) / 3:.1f}")
`,
  'two-orders': prog`
# This part reads price and delivery.
price, delivery = map(int, input().split())

print((price * 3 + delivery) * 2)
`,
  percent: prog`
# This part reads right and total.
right, total = map(int, input().split())

print(right * 100 // total)
`,
  chain: prog`
# This part reads n.
n = int(input())

print(3 ** n)
`,
}
export default solutions
