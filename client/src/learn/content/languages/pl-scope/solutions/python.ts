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
  marks: prog`
pupils = int(input())
for _ in range(pupils):
    total = 0
    for word in input().split():
        mark = int(word)
        total += mark
    print(total)
`,
  limit: prog`
limit = 50


def above(speed, allowed):
    return max(speed - allowed, 0)


def near_school(speed):
    limit = 30
    print(above(speed, limit))


def on_the_road(speed):
    print(above(speed, limit))


speed, school = map(int, input().split())
if school == 1:
    near_school(speed)
else:
    on_the_road(speed)
print(limit)
`,
}
export default solutions
