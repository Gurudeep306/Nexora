import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* heapq and bisect. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-heap-push': prog`
a = [{=a}]
heapq.heapify(a)        # @start
heapq.heappush(a, {=x}) # @push,look,swap,stop

# inside heappush:
#   while the parent    # @look,stop
#   is larger:
#     change places     # @swap
# a[0] is the smallest   @after
`,
    'pl-py-heap-tasks': prog`
p = [{=p}]
w = "tea exam game bus".split()
heap = []
for i in range(4):
    heapq.heappush(heap,
        (p[i], i, w[i]))  # @push

while heap:
    _, _, name = \
        heapq.heappop(heap)  # @pop
    print(name)              # @pop
# all done   @after
`,
    'pl-py-heap-bisect': prog`
def bisect_left(a, x):
    lo, hi = 0, len(a)       # @start
    while lo < hi:
        mid = (lo + hi) // 2 # @look
        if a[mid] < x:
            lo = mid + 1     # @right
        else:
            hi = mid         # @left
    return lo                # @after
`,
    'pl-py-heap-grade': prog`
limits = [40, 60, 75, 90]  # @start
grades = "FDCBA"           # @start

for mark in [{=m}]:
    i = bisect(limits, mark) # @mark
    print(grades[i])         # @mark
# the table did it   @after
`,
  },
  syntax: {
    heap: [
      ['import heapq', 'functions that work on a plain list'],
      '\n\nheap = [5, 1, 4]\n',
      ['heapq.heapify(heap)', 'puts the list into heap order, in place'],
      '\n',
      ['heapq.heappush(heap, 3)', 'adds one and lets it climb'],
      '\n',
      ['heapq.heappop(heap)', 'takes the smallest out: 1'],
      '\n',
      ['heap[0]', 'looks at the smallest, takes nothing'],
    ],
    tuple: [
      'heapq.heappush(heap, (',
      ['priority', 'compared first: the smaller one wins'],
      ', ',
      ['number', 'never the same twice, so it ends every tie'],
      ', ',
      ['task', 'just travels along'],
      '))\n\n',
      ['_, _, task', 'three names; the first two are not needed'],
      ' = heapq.heappop(heap)',
    ],
    sides: [
      'from bisect import (\n    ',
      ['bisect_left, bisect_right', 'both want a sorted list'],
      ')\n\na = [10, 20, 20, 30]\n',
      ['bisect_left(a, 20)', 'in front of the equal ones: 1'],
      '\n',
      ['bisect_right(a, 20)', 'behind the equal ones: 3'],
      '\n',
      ['bisect_left(a, 99)', 'larger than all: 4, which is len(a)'],
    ],
    table: [
      ['limits = [40, 60, 75, 90]', 'sorted, one less than there are grades'],
      '\n',
      ['grades = "FDCBA"', 'a text works as a table, too'],
      '\n\ngrades[',
      ['bisect(limits, mark)', 'how many limits are reached'],
      ']\n\n',
      ['insort(a, x)', 'finds the place and inserts x there'],
    ],
  },
  bridge: {},
  labs: {
    pops: {
      code: prog`
import heapq

heap = []
for x in [5, 1, 4]:
    heapq.heappush(heap, x)
while heap:
    x = heapq.heappop(heap)
    print(x, end=" ")
print()
`,
      out: '1 4 5 \n',
    },
    tie: {
      code: prog`
import heapq

h = []
heapq.heappush(h, (1, "ravi"))
heapq.heappush(h, (1, "asha"))
print(heapq.heappop(h)[1])
`,
      out: 'asha\n',
    },
    between: {
      code: prog`
from bisect import (
    bisect_left, bisect_right)

a = [10, 20, 20, 20, 30]
print(bisect_left(a, 20),
      bisect_right(a, 20))
`,
      out: '1 4\n',
    },
    insort: {
      code: prog`
from bisect import insort

scores = []
for x in [50, 20, 40]:
    insort(scores, x)
print(scores)
`,
      out: '[20, 40, 50]\n',
    },
  },
  breaks: {
    'is-sorted': {
      code: prog`
import heapq

prices = [50, 80, 35, 20]
heapq.heapify(prices)
print(*prices)
`,
      line: [5, 4],
      kind: 'wrong',
      shows: '20 50 35 80\n',
      why: 'Only the front of a heap is sure. To get all in order, pop them one by one, or just sort.',
      fix: prog`
import heapq

prices = [50, 80, 35, 20]
heapq.heapify(prices)
while prices:
    x = heapq.heappop(prices)
    print(x, end=" ")
`,
      out: '20 35 50 80 ',
    },
    dicts: {
      code: prog`
import heapq

h = []
jobs = [{"id": 1}, {"id": 2}]
for job in jobs:
    heapq.heappush(h, (1, job))
first = heapq.heappop(h)
print(first[1]["id"])
`,
      line: 6,
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 6, in <module>\n    heapq.heappush(h, (1, job))\n    ~~~~~~~~~~~~~~^^^^^^^^^^^^^\nTypeError: \'<\' not supported between instances of \'dict\' and \'dict\'',
      match: "TypeError: '<' not supported between instances of 'dict' and 'dict'",
      why: 'Both priorities are 1, so Python goes on to compare the dicts, and dicts have no order. A running number in between ends the tie.',
      fix: prog`
import heapq

h = []
jobs = [{"id": 1}, {"id": 2}]
for i, job in enumerate(jobs):
    entry = (1, i, job)
    heapq.heappush(h, entry)
first = heapq.heappop(h)
print(first[2]["id"])
`,
      out: '1\n',
    },
    found: {
      code: prog`
from bisect import bisect_left

a = [10, 20, 30]
x = 25
i = bisect_left(a, x)
there = i < len(a)
print("yes" if there else "no")
`,
      line: 6,
      kind: 'wrong',
      shows: 'yes\n',
      why: 'bisect gives the place where 25 would go, whether it is there or not. Look whether 25 really stands there.',
      fix: prog`
from bisect import bisect_left

a = [10, 20, 30]
x = 25
i = bisect_left(a, x)
there = (i < len(a)
         and a[i] == x)
print("yes" if there else "no")
`,
      out: 'no\n',
    },
    'on-the-line': {
      code: prog`
from bisect import bisect_left

limits = [40, 60, 75, 90]
grades = "FDCBA"
mark = 60
i = bisect_left(limits, mark)
print(grades[i])
`,
      line: [6, 1],
      kind: 'wrong',
      shows: 'D\n',
      why: 'bisect_left stops in front of the 60, so the limit does not count as reached. bisect_right steps over it.',
      fix: prog`
from bisect import bisect_right

limits = [40, 60, 75, 90]
grades = "FDCBA"
mark = 60
i = bisect_right(limits, mark)
print(grades[i])
`,
      out: 'C\n',
    },
  },
  arrange: {
    three: {
      before: 'import heapq\n',
      lines: ['nums = [5, 3, 1, 4, 2]', 'heapq.{{heapify|heappushpop}}(nums)', 'for _ in range(3):', '    x = heapq.{{heappop|heapify}}(nums)', '    print(x, end=" ")'],
      after: 'print()',
      out: '1 2 3 \n',
    },
    size: {
      before: 'from bisect import bisect_left\n',
      lines: ['limits = [90, 100, 110]', 'sizes = ["S", "M", "L", {{"XL"|"S"}}]', 'for cm in [100, 120]:', '    i = bisect_left({{limits|sizes}}, cm)', '    print({{sizes|limits}}[i])'],
      out: 'M\nXL\n',
      free: [[0, 1]],
    },
  },
  makes: {
    ropes: {
      starter: 'import heapq\n\nropes = [int(x) for x in input().split()]\ncost = 0\n# your code here\nprint(cost)\n',
      idiom: '`heapq.heapreplace(heap, x)` pops and pushes in one go. Handy in loops like this one.',
    },
    doctor: {
      starter: 'import heapq\nimport sys\n\nheap = []\nfor line in sys.stdin:\n    what, *rest = line.split()\n    # rest is [priority, name] for add, and empty for next\n    print(what)\n',
      idiom: '`itertools.count()` gives the running number: `next(numbers)` each time you push.',
    },
    budget: {
      starter: 'import sys\nfrom bisect import bisect_left, bisect_right\n\nprices = [int(x) for x in input().split()]\nfor line in sys.stdin:\n    low, high = map(int, line.split())\n    print(0)\n',
      idiom: 'For large sorted tables, NumPy’s `searchsorted` and pandas do the same for a whole column.',
    },
    parcel: {
      starter: 'from bisect import bisect_left\n\nlimits = [int(x) for x in input().split()]\nprices = [int(x) for x in input().split()]\nfor w in map(int, input().split()):\n    print(w)\n',
      idiom: 'Keep limits and prices as data. When the prices change, no code does.',
    },
  },
}
export default pack
