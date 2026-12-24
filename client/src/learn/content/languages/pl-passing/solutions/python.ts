import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  thrice: prog`
def grow(n):
    return n + 10


x = int(input())
x = grow(x)
x = grow(x)
x = grow(x)
print(x)
`,
  swap: prog`
def swapped(p, q):
    return q, p


a, b = map(int, input().split())
a, b = swapped(a, b)
print(a, b)
`,
  raise: prog`
def raise_all(xs, k):
    for i in range(len(xs)):
        xs[i] += k


k = int(input())
xs = [int(word) for word in input().split()]
raise_all(xs, k)
print(*xs)
`,
  middle: prog`
def middle(xs):
    own = sorted(xs)
    return own[len(own) // 2]


xs = [int(word) for word in input().split()]
print(middle(xs))
print(*xs)
`,
  cheer: prog`
def shout(s):
    return s + "!"


word, n = input().split()
for _ in range(int(n)):
    word = shout(word)
print(word)
`,
}
export default solutions
