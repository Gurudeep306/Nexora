import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/python'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  thrice: {
    dropped: prog`
def grow(n):
    return n + 10


x = int(input())
grow(x)
grow(x)
grow(x)
print(x)
`,
    once: prog`
def grow(n):
    return n + 10


x = int(input())
x = grow(x)
grow(x)
grow(x)
print(x)
`,
    twice: swap(solutions.thrice, ['x = grow(x)\nx = grow(x)\nx = grow(x)', 'x = grow(x)\nx = grow(x)']),
  },
  swap: {
    'second-twice': prog`
def swapped(p, q):
    p = q
    q = p
    return p, q


a, b = map(int, input().split())
a, b = swapped(a, b)
print(a, b)
`,
    'first-twice': prog`
def swapped(p, q):
    q = p
    p = q
    return p, q


a, b = map(int, input().split())
a, b = swapped(a, b)
print(a, b)
`,
    unchanged: swap(solutions.swap, ['a, b = swapped(a, b)', 'swapped(a, b)']),
  },
  raise: {
    copies: prog`
def raise_all(xs, k):
    for x in xs:
        x += k


k = int(input())
xs = [int(word) for word in input().split()]
raise_all(xs, k)
print(*xs)
`,
    sets: prog`
def raise_all(xs, k):
    for i in range(len(xs)):
        xs[i] = k


k = int(input())
xs = [int(word) for word in input().split()]
raise_all(xs, k)
print(*xs)
`,
    'at-the-end': swap(solutions.raise, ['    for i in range(len(xs)):\n        xs[i] += k', '    xs.append(k)']),
    'not-last': swap(solutions.raise, ['range(len(xs))', 'range(len(xs) - 1)']),
  },
  middle: {
    sorted: prog`
def middle(xs):
    xs.sort()
    return xs[len(xs) // 2]


xs = [int(word) for word in input().split()]
print(middle(xs))
print(*xs)
`,
    unsorted: prog`
def middle(xs):
    own = list(xs)
    return own[len(own) // 2]


xs = [int(word) for word in input().split()]
print(middle(xs))
print(*xs)
`,
  },
  cheer: {
    same: prog`
def shout(s):
    return s + "!"


word, n = input().split()
for _ in range(int(n)):
    shout(word)
print(word)
`,
    one: prog`
def shout(s):
    return s + "!"


word, n = input().split()
word = shout(word)
print(word)
`,
    'one-more': swap(solutions.cheer, ['range(int(n))', 'range(int(n) + 1)']),
  },
}
export default slips
