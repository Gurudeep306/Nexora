import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  queue: prog`
import sys
from collections import deque

queue = deque()
for line in sys.stdin:
    what, *name = line.split()
    if what == "join":
        queue.append(name[0])
    elif what == "vip":
        queue.appendleft(name[0])
    else:
        print(queue.popleft() if queue else "nobody")
`,
  average: prog`
from collections import deque

k = int(input())
last = deque(maxlen=k)
for x in input().split():
    last.append(int(x))
    print(max(last))
`,
  basket: prog`
from collections import Counter

need = Counter(input().split())
have = Counter(input().split())
missing = need - have
for item, n in sorted(missing.items()):
    print(item, n)
if not missing:
    print("all there")
`,
  marks: prog`
import sys
from collections import defaultdict

marks = defaultdict(list)
for line in sys.stdin:
    name, mark = line.split()
    marks[name].append(int(mark))
for name, m in marks.items():
    print(f"{name} {sum(m) / len(m):.1f}")
`,
}
export default solutions
