import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  bus: prog`
# This part reads people, off and on.
people, off, on = map(int, input().split())

people = people - off
print(people)
people = people + on
print(people)
`,
  delivery: prog`
# This part reads price.
price = int(input())

DELIVERY = 40
one = price + DELIVERY
print(one)
print(one + one)
`,
  six: prog`
# This part reads runs and wickets.
runs, wickets = map(int, input().split())

print(f"Before:\t{runs}/{wickets}")
runs = runs + 6
print(f"After:\t{runs}/{wickets}")
`,
  'last-two': prog`
# This part reads a and b.
a, b = map(int, input().split())

total = a + b
print(total)
a = b
b = total
total = a + b
print(total)
a = b
b = total
total = a + b
print(total)
`,
}
export default solutions
