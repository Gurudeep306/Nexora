import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'price-tag': prog`
item = input()

price = input()
print(f"{item} costs {price} rupees")
`,
  date: prog`
day, month, year = input().split()
print(f"{day}/{month}/{year}")
`,
  plates: prog`
dish = input()

price, plates = map(float, input().split())
print(f"{dish}: {price * plates:.2f}")
`,
  tickets: prog`
tickets, price = map(int, input().split())
name = input()
print(name)
print(f"Total:{tickets * price:7}")
`,
}
export default solutions
