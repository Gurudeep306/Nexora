import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  weeks: prog`
total = 0
days = 0
for word in input().split():
    steps = int(word)
    total += steps
    days += 1
    if days == 7:
        print(total)
        total = 0
        days = 0
if days > 0:
    print(total)
`,
  order: prog`
def in_order(xs):
    ok = True
    for i in range(1, len(xs)):
        if xs[i] < xs[i - 1]:
            ok = False
    return ok


row = [int(word) for word in input().split()]
print("yes" if in_order(row) else "no")
`,
  votes: prog`
counts = {}  # in the order of their first vote
for vote in input().split():
    counts[vote] = counts.get(vote, 0) + 1

best = ""
most = 0
for name in counts:
    if counts[name] > most:
        best = name
        most = counts[name]
print(best, counts[best])
`,
  middle: prog`
def middle(a, b, c):
    if a <= b and b <= c:
        return b
    if a <= c and c <= b:
        return c
    if b <= a and a <= c:
        return a
    if b <= c and c <= a:
        return c
    if c <= a and a <= b:
        return a
    return b


a, b, c = map(int, input().split())
print(middle(a, b, c))
`,
}
export default solutions
