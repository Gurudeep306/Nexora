import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  backwards: prog`
xs = [int(w) for w in input().split()]
for i in range(len(xs) - 1, -1, -1):
    print(xs[i])
`,
  lookup: prog`
i, *xs = [int(w) for w in input().split()]
if 0 <= i < len(xs):
    print(xs[i])
else:
    print("none")
`,
  undo: prog`
xs = [int(w) for w in input().split()]
kept = []
for x in xs:
    if x != 0:
        kept.append(x)
    elif len(kept) > 0:
        kept.pop()
for x in kept:
    print(x)
`,
  room: prog`
n = int(input())
capacity = 4
while capacity < n:
    capacity *= 2
print(capacity)
`,
}
export default solutions
