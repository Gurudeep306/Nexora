import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  collatz: prog`
def steps(n):
    yield n
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        yield n

values = list(steps(int(input())))
print(*values)
print(len(values))
`,
  ratio: prog`
def above(marks):
    marks = list(marks)
    average = sum(marks) / len(marks)
    return average, sum(m > average for m in marks)

marks = (int(x) for x in input().split())
average, count = above(marks)
print(f"{average:.1f} {count}")
`,
  average: prog`
import sys

def numbers(lines):
    for line in lines:
        line = line.strip()
        if line == "end":
            return
        if line:
            yield float(line)

def averages(xs):
    total = count = 0
    for x in xs:
        total += x
        count += 1
        yield total / count

for a in averages(numbers(sys.stdin)):
    print(f"{a:.1f}")
`,
  flat: prog`
import json

def flat(x):
    if isinstance(x, list):
        for part in x:
            yield from flat(part)
    else:
        yield x

values = list(flat(json.loads(input())))
print(*values)
print(sum(values))
`,
}
export default solutions
