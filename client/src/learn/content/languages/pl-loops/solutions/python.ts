import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  doubling: prog`
goal = int(input())
money = 1
days = 0
while money < goal:
    money *= 2
    days += 1
print(days)
`,
  table: prog`
n = int(input())
for i in range(1, 6):
    print(n * i)
`,
  above: prog`
temps = [int(w) for w in input().split()]
for t in temps:
    if t > 30:
        print(t)
`,
  'first-negative': prog`
xs = [int(w) for w in input().split()]
at = -1
for i, x in enumerate(xs):
    if x < 0:
        at = i
        break
print(at if at >= 0 else "none")
`,
  streak: prog`
days = [int(w) for w in input().split()]
now = best = 0
for d in days:
    now = now + 1 if d == 1 else 0
    if now > best:
        best = now
print(best)
`,
}
export default solutions
