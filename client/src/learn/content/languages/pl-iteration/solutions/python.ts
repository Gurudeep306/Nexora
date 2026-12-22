import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  groups: prog`
xs = [int(w) for w in input().split()]
it = iter(xs)
for n in it:
    print(sum(next(it) for _ in range(n)))
`,
  winners: prog`
n = int(input())
names = input().split()
marks = [int(w) for w in input().split()]
rows = sorted(zip(names, marks), key=lambda row: row[1], reverse=True)
for place, (name, mark) in enumerate(rows, start=1):
    print(place, name)
`,
  sale: prog`
prices = [int(w) for w in input().split()]
new = [p - 10 for p in prices if p >= 100]
for p in new:
    print(p)
print("total", sum(new))
`,
  mirror: prog`
from itertools import count, islice

n, k = map(int, input().split())
mirrors = (x for x in count(n + 1) if str(x) == str(x)[::-1])
for x in islice(mirrors, k):
    print(x)
`,
  turns: prog`
from itertools import zip_longest

a, b = map(int, input().split())

def steps(x):
    while x != 1:
        yield x
        x = x // 2 if x % 2 == 0 else 3 * x + 1
    yield 1

for pair in zip_longest(steps(a), steps(b)):
    for x in pair:
        if x is not None:      # None: this one is over
            print(x)
`,
}
export default solutions
