import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
seconds = 36500 * 24 * 60 * 60
print(seconds)
`,
  hours: prog`
minutes = 500
print(minutes // 60, minutes % 60)
`,
  average: prog`
a = 70
b = 85
c = 92
print(f"{(a + b + c) / 3:.1f}")
`,
  'two-orders': prog`
price = 40
delivery = 25
print((price * 3 + delivery) * 2)
`,
  percent: prog`
right = 45
total = 60
print(right * 100 // total)
`,
}
export default solutions
