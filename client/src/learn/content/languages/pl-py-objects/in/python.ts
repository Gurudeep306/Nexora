import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* How objects live. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-obj-names': prog`
a = [1, 2]       # @make
b = a            # @second
b.append({=x})   # @change
b = [0]          # @move
print(a, b)      # @after
`,
    'pl-py-obj-copy': prog`
from copy import copy, deepcopy

a = ["om", [70, 80]] # @start
b = {=k}(a)          # @copy
b[1][0] = {=x}       # @inner
b[0] = "zoya"        # @outer
print(a)             # @after
`,
    'pl-py-obj-count': prog`
class Film:
    def __del__(self):   # @zero
        print("film is gone")

a = Film()               # @one
b = a                    # @two
{=o} = None                 # @less
# now the other one, too
a = b = None             # @zero
# just let go   @after
`,
    'pl-py-obj-ring': prog`
a = Person("{=p}")   # @start
b = Person("{=q}")   # @start
a.friend = b         # @friends
b.friend = a         # @friends

a = b = None         # @drop,reach
print(gc.collect())  # @collect
`,
  },
  syntax: {
    is: [
      ['a == b', 'equal in value?'],
      '\n',
      ['a is b', 'the very same object?'],
      '\n',
      ['x is None', 'the usual way to ask for None'],
      '\n',
      ['id(a)', 'a number for this object, as long as it lives'],
    ],
    copy: [
      ['a[:]', 'a new list, the same contents'],
      '   ',
      ['a.copy()', 'the same, for lists, dicts and sets'],
      '\nimport copy\n',
      ['copy.copy(x)', 'one level, for any object'],
      '\n',
      ['copy.deepcopy(x)', 'all levels'],
      '\n',
      ['[row[:] for row in board]', 'two levels, and fast'],
    ],
    life: [
      ['del a', 'takes away the name'],
      '\n',
      ['a = None', 'lets go, and keeps the name'],
      '\n\nimport weakref\n',
      ['r = weakref.ref(film)', 'a pointer that does not count'],
      '\n',
      ['r()', 'the film, or None if it is gone'],
    ],
    gc: [
      'import gc\n\n',
      ['gc.collect()', 'look for rings now; gives how many it found'],
      '\n',
      ['gc.disable()', 'switch it off; counting goes on'],
      '\n\nimport sys\n',
      ['sys.getrefcount(x)', 'the count, plus one for this call'],
    ],
  },
  bridge: {},
  labs: {
    argument: {
      code: prog`
def f(xs):
    xs.append(3)
    xs = [9]

a = [1, 2]
f(a)
print(a)
`,
      out: '[1, 2, 3]\n',
    },
    slice: {
      code: prog`
a = [[1], [2]]
b = a[:]
b[0].append(5)
b.append([3])
print(a)
`,
      out: '[[1, 5], [2]]\n',
    },
    'del-name': {
      code: prog`
a = [1, 2]
b = a
del a
print(b)
`,
      out: '[1, 2]\n',
    },
    'self-list': {
      code: prog`
a = [1]
a.append(a)
print(a)
`,
      out: '[1, [...]]\n',
    },
  },
  breaks: {
    rows: {
      code: prog`
board = [[0] * 2] * 2
board[0][0] = 1
print(board)
`,
      line: 1,
      kind: 'wrong',
      shows: '[[1, 0], [1, 0]]\n',
      why: '* 2 on the outside copies the pointer, not the row. Both rows are one list. A comprehension makes a new row each time.',
      fix: prog`
board = [[0] * 2
         for _ in range(2)]
board[0][0] = 1
print(board)
`,
      out: '[[1, 0], [0, 0]]\n',
    },
    default: {
      code: prog`
def add(name, team=[]):
    team.append(name)
    return team

print(add("asha"))
print(add("om"))
`,
      line: 1,
      kind: 'wrong',
      shows: "['asha']\n['asha', 'om']\n",
      why: 'The default is made once, at def, and every call gets the same list. Take None, and make the list inside.',
      fix: prog`
def add(name, team=None):
    if team is None:
        team = []
    team.append(name)
    return team

print(add("asha"))
print(add("om"))
`,
      out: "['asha']\n['om']\n",
    },
    keeps: {
      code: prog`
import weakref

class Photo: pass

alive = weakref.WeakSet()
seen = []
for i in range(4):
    p = Photo()
    alive.add(p)
    seen.append(p)
    last_two = seen[-2:]
del p
print(len(alive))
`,
      line: [10, 11],
      kind: 'wrong',
      shows: '4\n',
      why: 'last_two has only two, but seen still points to all of them. Drop the old ones from seen itself, or use a deque with maxlen=2.',
      fix: prog`
import weakref

class Photo: pass

alive = weakref.WeakSet()
seen = []
for i in range(4):
    p = Photo()
    alive.add(p)
    seen.append(p)
    seen = seen[-2:]
del p
print(len(alive))
`,
      out: '2\n',
    },
    walk: {
      code: prog`
friends = {
    "asha": ["om"],
    "om": ["zoya"],
    "zoya": ["asha"],
}

def count(name):
    total = 1
    for f in friends[name]:
        total += count(f)
    return total

print(count("asha"))
`,
      line: 10,
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 13, in <module>\n    print(count("asha"))\n          ~~~~~^^^^^^^^\n  …\nRecursionError: maximum recursion depth exceeded',
      match: 'RecursionError: maximum recursion depth exceeded',
      why: 'From zoya it goes back to asha, and round again. Whoever walks through pointers must remember where they have been.',
      fix: prog`
friends = {
    "asha": ["om"],
    "om": ["zoya"],
    "zoya": ["asha"],
}

def count(name, seen):
    if name in seen:
        return 0
    seen.add(name)
    total = 1
    for f in friends[name]:
        total += count(f, seen)
    return total

print(count("asha", set()))
`,
      out: '3\n',
    },
  },
  arrange: {
    backup: {
      before: 'import copy\n\nboard = [[1, 2], [3, 4]]',
      lines: ['saved = copy.{{deepcopy|copy}}(board)', 'board[0][0] = 9', 'board = {{saved|board}}', 'print(board)'],
      out: '[[1, 2], [3, 4]]\n',
    },
    parent: {
      before: 'import weakref\n\nclass Person:\n    def __init__(self, name):\n        self.name = name\n',
      lines: ['asha, om = Person("Asha"), Person("Om")', 'asha.child = om', 'om.parent = {{weakref.ref(asha)|asha}}', 'print(om.{{parent()|parent}}.name, end=" ")', '{{del asha|del om}}', 'print(om.parent())'],
      free: [[1, 2]],
      out: 'Asha None\n',
    },
  },
  makes: {
    without: {
      starter: 'def without(xs, x):\n    return xs  # your code here\n\nold = [int(p) for p in input().split()]\nnew = without(old, int(input()))\nprint(new, old, new is old)\n',
      idiom: 'As sort and sorted: either change the list and give back None, or give back a new one. Not both.',
    },
    history: {
      starter: 'import copy\nimport sys\n\nboard = [[0, 0], [0, 0]]\nhistory = []\nfor line in sys.stdin:\n    if line.strip() == "undo":\n        pass  # your code here\n    else:\n        r, c, v = map(int, line.split())\n        board[r][c] = v\nprint(board)\n',
      idiom: 'For large data, keep only the change, such as `(r, c, old)`, and not a copy of everything.',
    },
    weak: {
      starter: 'import sys\nfrom weakref import WeakValueDictionary\n\nclass Picture:\n    pass\n\ncache = {}  # your code here\nin_use = {}\nfor line in sys.stdin:\n    what, name = line.split()\n    if what == "open":\n        if name not in cache:\n            pic = Picture()\n            cache[name] = pic\n        in_use[name] = cache[name]\n    # and here\n    print(len(cache))\n',
      idiom: 'In most programs `functools.lru_cache(maxsize=100)` is enough: it throws out the oldest.',
    },
    sizes: {
      starter: 'def count(x):\n    return 1  # your code here\n\na = [1]\nring = [2, a]\na.append(ring)\nsmall, twin = [0], [0]\nshared = [small, small, twin]\nprint(count({"ring": ring, "shared": shared, "flat": [1, 2]}[input()]))\n',
      idiom: 'deepcopy, pickle and the collector all walk this way: a dict or set of ids they have seen.',
    },
  },
}
export default pack
