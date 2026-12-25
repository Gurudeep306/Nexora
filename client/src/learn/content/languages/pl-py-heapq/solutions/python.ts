import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  ropes: prog`
import heapq

ropes = [int(x) for x in input().split()]
heapq.heapify(ropes)
cost = 0
while len(ropes) > 1:
    both = heapq.heappop(ropes) + heapq.heappop(ropes)
    cost += both
    heapq.heappush(ropes, both)
print(cost)
`,
  doctor: prog`
import heapq
import sys
from itertools import count

heap = []
numbers = count()
for line in sys.stdin:
    what, *rest = line.split()
    if what == "add":
        p, name = rest
        heapq.heappush(heap, (int(p), next(numbers), name))
    elif heap:
        print(heapq.heappop(heap)[2])
    else:
        print("nobody")
`,
  budget: prog`
import sys
from bisect import bisect_left, bisect_right

prices = [int(x) for x in input().split()]
for line in sys.stdin:
    low, high = map(int, line.split())
    print(bisect_right(prices, high) - bisect_left(prices, low))
`,
  parcel: prog`
from bisect import bisect_left

limits = [int(x) for x in input().split()]
prices = [int(x) for x in input().split()]
for w in map(int, input().split()):
    print(prices[bisect_left(limits, w)])
`,
}
export default solutions
