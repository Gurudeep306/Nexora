import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  turns: prog`
from itertools import cycle

names = input().split()
jobs = input().split()
for job, name in zip(jobs, cycle(names)):
    print(f"{job}: {name}")
`,
  voucher: prog`
from itertools import combinations

voucher = int(input())
prices = [int(x) for x in input().split()]
print(sum(a + b == voucher for a, b in combinations(prices, 2)))
`,
  squeeze: prog`
from itertools import groupby

word = input()
print(" ".join(f"{k}{len(list(run))}" for k, run in groupby(word)))
`,
  stairs: prog`
from functools import cache

@cache
def ways(n):
    if n < 2:
        return 1
    return ways(n - 1) + ways(n - 2)

print(ways(int(input())))
`,
}
export default solutions
