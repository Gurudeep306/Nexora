import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    weeks: {
      starter: prog`
total = 0
days = 0
for word in input().split():
    steps = int(word)
    total += steps
    days += 1
    if days == 7:
        print(total)
        days = 0
if days > 0:
    print(total)
`,
      idiom: '`breakpoint()` inside the `if` stops the program there, once a week. Type `total` to see it.',
    },
    order: {
      starter: prog`
def in_order(xs):
    ok = True
    for i in range(1, len(xs)):
        ok = xs[i] >= xs[i - 1]
    return ok


row = [int(word) for word in input().split()]
print("yes" if in_order(row) else "no")
`,
      idiom: '`all(a <= b for a, b in zip(row, row[1:]))` asks every pair of neighbours.',
    },
    votes: {
      starter: prog`
counts = {}  # in the order of their first vote
for vote in input().split():
    counts[vote] = counts.get(vote, 0) + 1

best = ""
most = 0
for name in counts:
    if counts[name] > most:
        best = name
print(best, counts[best])
`,
      idiom: '`max(counts, key=counts.get)` does it in one line. For a tie it takes the first one too.',
    },
    middle: {
      starter: prog`
def middle(a, b, c):
    if a <= b and b <= c:
        return b
    if a <= c and c <= b:
        return c
    if b <= a and a <= c:
        return a
    if b <= c and c <= a:
        return b
    if c <= a and a <= b:
        return a
    return c


a, b, c = map(int, input().split())
print(middle(a, b, c))
`,
      idiom: 'No branches at all: `sorted([a, b, c])[1]`. In a branch, `a <= b <= c` is allowed too.',
    },
  },
}
export default pack
