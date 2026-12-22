import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  countdown: prog`
def countdown(n):
    xs = [0] * n
    for i in range(n):
        xs[i] = n - i
    return xs


n = int(input())
print(*countdown(n))
`,
  raised: prog`
def raised(marks):
    fresh = []
    for m in marks:
        fresh.append(m + 10)
    return fresh


input()
marks = [int(word) for word in input().split()]
new = raised(marks)
print(*marks)
print(*new)
`,
  total: prog`
def total(n):
    s = 0
    for i in range(1, n + 1):
        s += i
    return s


print(total(int(input())))
`,
}
export default solutions
