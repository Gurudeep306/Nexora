import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  without: prog`
def without(xs, x):
    return [y for y in xs if y != x]

old = [int(p) for p in input().split()]
new = without(old, int(input()))
print(new, old, new is old)
`,
  history: prog`
import copy
import sys

board = [[0, 0], [0, 0]]
history = []
for line in sys.stdin:
    if line.strip() == "undo":
        if history:
            board = history.pop()
    else:
        r, c, v = map(int, line.split())
        history.append(copy.deepcopy(board))
        board[r][c] = v
print(board)
`,
  weak: prog`
import sys
from weakref import WeakValueDictionary

class Picture:
    pass

cache = WeakValueDictionary()
in_use = {}
for line in sys.stdin:
    what, name = line.split()
    if what == "open":
        if name not in cache:
            pic = Picture()
            cache[name] = pic
        in_use[name] = cache[name]
        pic = None
    else:
        del in_use[name]
    print(len(cache))
`,
  sizes: prog`
def count(x):
    seen = {id(x)}
    todo = [x]
    n = 0
    while todo:
        n += 1
        for part in todo.pop():
            if isinstance(part, list) and id(part) not in seen:
                seen.add(id(part))
                todo.append(part)
    return n

a = [1]
ring = [2, a]
a.append(ring)
small, twin = [0], [0]
shared = [small, small, twin]
print(count({"ring": ring, "shared": shared, "flat": [1, 2]}[input()]))
`,
}
export default solutions
