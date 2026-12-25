import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/python'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  marks: {
    keeps: prog`
pupils = int(input())
total = 0
for _ in range(pupils):
    for word in input().split():
        mark = int(word)
        total += mark
    print(total)
`,
    last: prog`
pupils = int(input())
for _ in range(pupils):
    total = 0
    for word in input().split():
        mark = int(word)
        total = mark
    print(total)
`,
    grand: swap(solutions.marks, ['for _ in', 'total = 0\nfor _ in'], ['    total = 0\n', ''], ['    print(total)', 'print(total)']),
    'each-mark': swap(solutions.marks, ['    print(total)', '        print(total)']),
  },
  add: {
    last: prog`
total = 0


def add(n):
    global total
    total = n


for word in input().split():
    add(int(word))
print(total)
`,
    counts: prog`
total = 0


def add(n):
    global total
    total += 1


for word in input().split():
    add(int(word))
print(total)
`,
    undeclared: prog`
total = 0


def add(n):
    total += n


for word in input().split():
    add(int(word))
print(total)
`,
    own: prog`
total = 0


def add(n):
    # make the shared total grow by n
    total = n


for word in input().split():
    add(int(word))
print(total)
`,
  },
  best: {
    zero: prog`
best = 0


def look(n):
    best = 0
    if n > best:
        best = n


for word in input().split():
    look(int(word))
print(best)
`,
    last: prog`
best = 0


def look(n):
    global best
    best = n


for word in input().split():
    look(int(word))
print(best)
`,
    'each-time': swap(solutions.best, ['        best = n\n', '        best = n\n    print(best)\n'], ['(int(word))\nprint(best)\n', '(int(word))\n']),
    undeclared: swap(solutions.best, ['    global best\n', '']),
  },
  highest: {
    own: prog`
def highest(n):
    # hand back the largest n of all calls so far
    return n


for word in input().split():
    print(highest(int(word)))
`,
    late: prog`
def highest(n):
    before = highest.top
    highest.top = max(before, n)
    return before


highest.top = 0
for word in input().split():
    print(highest(int(word)))
`,
    undeclared: swap(solutions.highest, ['    highest.top = max(highest.top, n)\n    return highest.top\n', '    if n > top:\n        top = n\n    return top\n'], ['highest.top = 0', 'top = 0']),
    stuck: swap(solutions.highest, ['max(', 'min(']),
    adds: swap(solutions.highest, ['max(highest.top, n)', 'highest.top + n']),
  },
  limit: {
    fifty: prog`
limit = 50


def above(speed, allowed):
    return max(speed - allowed, 0)


def near_school(speed):
    # in this room the limit is 30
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
    everywhere: prog`
limit = 30


def above(speed, allowed):
    return max(speed - allowed, 0)


def near_school(speed):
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
    leaks: swap(solutions.limit, ['    limit = 30', '    global limit\n    limit = 30']),
  },
}
export default slips
