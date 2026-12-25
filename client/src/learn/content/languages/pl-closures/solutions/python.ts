import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  times: prog`
def add_three(n):
    return n + 3


def apply_times(f, n, x):
    for _ in range(n):
        x = f(x)
    return x


n, x = map(int, input().split())
print(apply_times(add_three, n, x))
`,
  big: prog`
def count_if(xs, test):
    count = 0
    for x in xs:
        if test(x):
            count += 1
    return count


xs = [int(word) for word in input().split()]
print(count_if(xs, lambda k: k > 10))
`,
  running: prog`
def make_total():
    total = 0

    def add(x):
        nonlocal total
        total += x
        return total

    return add


add = make_total()
for word in input().split():
    print(add(int(word)))
`,
  table: prog`
x = int(input())
all_times = []
for k in range(1, 4):
    all_times.append(lambda n, k=k: n * k)
for times in all_times:
    print(times(x))
`,
  evens: prog`
xs = [int(word) for word in input().split()]
squares = [x * x for x in xs if x % 2 == 0]
print(sum(squares))
`,
}
export default solutions
