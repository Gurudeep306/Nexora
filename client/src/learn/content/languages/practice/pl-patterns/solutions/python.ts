import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'number-rows': prog`
# This part reads n.
n = int(input())

for r in range(1, n + 1):
    for _ in range(1, r + 1):
        print(r, end="")
    print()
`,
  cross: prog`
# This part reads n.
n = int(input())

for r in range(1, n + 1):
    for c in range(1, n + 1):
        if r == c or r + c == n + 1:
            print("*", end="")
        else:
            print(".", end="")
    print()
`,
  bars: prog`
# This part reads sold.
sold = [int(word) for word in input().split()]

for books in sold:
    print(f"{books} ", end="")
    for _ in range(books):
        print("*", end="")
    print()
`,
  calendar: prog`
# This part reads first and days.
first, days = map(int, input().split())

for _ in range(1, first):
    print("   ", end="")
for day in range(1, days + 1):
    print(f"{day:3}", end="")
    if (day + first - 1) % 7 == 0 or day == days:
        print()
`,
}
export default solutions
