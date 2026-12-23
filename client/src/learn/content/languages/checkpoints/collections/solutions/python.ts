import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const sum = prog`
n = int(input())
total = 0
for _ in range(n):
    item, pieces, price = input().split()
    money = int(pieces) * int(price)
    total += money
print(f"{n} sales, {total} rupees")
`
const biggest = swap(sum, ['total = 0\n', 'total = 0\nbest = 0\nbest_item = ""\n'], ['    total += money\n', '    total += money\n    if money > best:\n        best = money\n        best_item = item\n']) + 'print(f"Biggest: {best_item}, {best}")\n'
const items = swap(biggest, ['best_item = ""\n', 'best_item = ""\nsold = {}\n'], ['    total += money\n', '    total += money\n    sold[item] = sold.get(item, 0) + money\n']) + `for item, money in sold.items():
    print(item, money)
`
const top = items + `best_items = sorted(sold, key=lambda item: sold[item], reverse=True)
for place, item in enumerate(best_items[:3], start=1):
    print(f"{place}. {item} {sold[item]}")
`

const solutions: PackSolutions = {
  sum,
  biggest,
  items,
  top,
  seats: prog`
rows, k = map(int, input().split())
found = "none"
for number in range(1, rows + 1):
    if "." * k in input():
        found = number
        break
print(found)
`,
  both: prog`
first = input().split()
second = input().split()
for thing in sorted(set(first)):
    if thing in second:
        print(thing)
`,
}
export default solutions
