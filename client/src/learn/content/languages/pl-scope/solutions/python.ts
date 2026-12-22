import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  add: prog`
total = 0


def add(n):
    global total
    total += n


for word in input().split():
    add(int(word))
print(total)
`,
  best: prog`
best = 0


def look(n):
    global best
    if n > best:
        best = n


for word in input().split():
    look(int(word))
print(best)
`,
  highest: prog`
def highest(n):
    highest.top = max(highest.top, n)
    return highest.top


highest.top = 0
for word in input().split():
    print(highest(int(word)))
`,
}
export default solutions
