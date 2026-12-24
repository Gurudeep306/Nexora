import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/python'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  times: {
    once: prog`
def add_three(n):
    return n + 3


def apply_times(f, n, x):
    if n > 0:
        x = f(x)
    return x


n, x = map(int, input().split())
print(apply_times(add_three, n, x))
`,
    'one-more': prog`
def add_three(n):
    return n + 3


def apply_times(f, n, x):
    for i in range(n + 1):
        x = f(x)
    return x


n, x = map(int, input().split())
print(apply_times(add_three, n, x))
`,
    lost: swap(solutions.times, ['        x = f(x)', '        f(x)']),
  },
  big: {
    zero: prog`
def count_if(xs, test):
    count = 0
    for x in xs:
        if test(x):
            count += 1
    return count


xs = [int(word) for word in input().split()]
print(count_if(xs, lambda k: k > 0))
`,
    'ten-too': prog`
def count_if(xs, test):
    count = 0
    for x in xs:
        if test(x):
            count += 1
    return count


xs = [int(word) for word in input().split()]
print(count_if(xs, lambda k: k >= 10))
`,
    small: swap(solutions.big, ['k > 10', 'k < 10']),
    sum: swap(solutions.big, ['count += 1', 'count += x']),
  },
  running: {
    echo: prog`
def make_total():
    total = 0

    def add(x):
        return total + x

    return add


add = make_total()
for word in input().split():
    print(add(int(word)))
`,
    behind: prog`
def make_total():
    total = 0

    def add(x):
        nonlocal total
        was = total
        total += x
        return was

    return add


add = make_total()
for word in input().split():
    print(add(int(word)))
`,
    undeclared: swap(solutions.running, ['        nonlocal total\n', '']),
  },
  table: {
    last: prog`
x = int(input())
all_times = []
for k in range(1, 4):
    all_times.append(lambda n: n * k)
for times in all_times:
    print(times(x))
`,
    'from-zero': prog`
x = int(input())
all_times = []
for k in range(3):
    all_times.append(lambda n, k=k: n * k)
for times in all_times:
    print(times(x))
`,
    'two-only': swap(solutions.table, ['range(1, 4)', 'range(1, 3)']),
    plus: swap(solutions.table, ['n * k', 'n + k']),
  },
  evens: {
    all: prog`
xs = [int(word) for word in input().split()]
squares = [x * x for x in xs]
print(sum(squares))
`,
    plain: prog`
xs = [int(word) for word in input().split()]
squares = [x for x in xs if x % 2 == 0]
print(sum(squares))
`,
    odd: swap(solutions.evens, ['x % 2 == 0', 'x % 2 != 0']),
    'how-many': swap(solutions.evens, ['sum(squares)', 'len(squares)']),
  },
}
export default slips
