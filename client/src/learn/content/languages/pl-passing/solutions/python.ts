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
}
export default solutions
