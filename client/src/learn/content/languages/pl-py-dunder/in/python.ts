import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Special methods. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-dun-show': prog`
class Money:
    def __init__(self, r):
        self.r = r
    def __repr__(self):
        return (f"Money("
                f"{self.r})")
    def {=s}(self):
        return f"₹{self.r}"

m = Money({=r})   # @start
print(m)          # @print
print(repr(m))    # @repr
print([m])        # @list
# repr first   @after
`,
    'pl-py-dun-hash': prog`
class P:
    # __init__ keeps self.x
    def __hash__(self):   # @add,drawer
        return hash(self.x)
    def __eq__(self, o):  # @eq
        return self.x == o.x

s = set()                 # @start
for x in [{=a}]:
    s.add(P(x))           # @add
print(P({=x}) in s)       # @after
`,
    'pl-py-dun-plus': prog`
class Rs:
    def __add__(self, o):   # @left
        return Rs(self.r
                     + int(o)) # @sum
    def __radd__(self, o):  # @right
        return self + o     # @answer
    # __init__, __int__ …

Rs({=m}) + {=n}          # @left
{=n} + Rs({=m})          # @int
# sum(…) starts with 0   @after
`,
    'pl-py-dun-iter': prog`
class Playlist:
    # __init__ keeps _songs,
    # here {=a} @start
    def __len__(self):       # @len
        return len(self._songs)
    def __getitem__(self, i): # @item
        return self._songs[i]
    def __iter__(self):      # @iter
        return iter(
            self._songs)

print(len(p))                # @len
print(p[0])                  # @item
for song in p:               # @next,stop
    print(song)
`,
  },
  syntax: {
    both: [
      'class Money:\n    ...\n    def ',
      ['__repr__', 'for programmers: lists, console, errors'],
      '(self):\n        ',
      ['return f"Money({self.r})"', 'looks like the code that makes it'],
      '\n\n    def ',
      ['__str__', 'for people: print and f-strings'],
      '(self):\n        ',
      ['return f"₹{self.r}"', 'gives a text back, prints nothing'],
    ],
    pair: [
      'class Seat:\n    ...\n    def ',
      ['__eq__', 'behind =='],
      '(self, other):\n        return ',
      ['(self.row, self.nr) == (other.row, other.nr)', 'compare as tuples, all at once'],
      '\n\n    def ',
      ['__hash__', 'for sets and dict keys'],
      '(self):\n        return ',
      ['hash((self.row, self.nr))', 'from the same values as __eq__'],
    ],
    ops: [
      'class Money:\n    ...\n    def ',
      ['__add__', 'a + b'],
      '(self, other):\n        ',
      ['return Money(self.r + other.r)', 'a new object; a and b stay'],
      '\n\n    def ',
      ['__lt__', 'a < b; enough for sorted, min and max'],
      '(self, other):\n        return self.r < other.r',
    ],
    box: [
      'class Playlist:\n    def ',
      ['__len__', 'len(p), and whether p is true'],
      '(self): return len(self._songs)\n    def ',
      ['__getitem__', 'p[i]'],
      '(self, i): return self._songs[i]\n    def ',
      ['__iter__', 'for song in p'],
      '(self): return ',
      ['iter(self._songs)', 'a fresh iterator for each loop'],
      '\n    def ',
      ['__contains__', 'x in p'],
      '(self, x): return x in self._songs',
    ],
  },
  bridge: {},
  labs: {
    texts: {
      code: prog`
word = "hi"
print(word, [word])
`,
      out: "hi ['hi']\n",
    },
    'no-eq': {
      code: prog`
class Coin:
    def __init__(self, value):
        self.value = value

print(Coin(5) == Coin(5))
`,
      out: 'False\n',
    },
    sorted: {
      code: prog`
class Mark:
    def __init__(self, n):
        self.n = n

    def __lt__(self, other):
        return self.n < other.n

    def __repr__(self):
        return str(self.n)

marks = [Mark(7), Mark(3),
         Mark(9)]
print(sorted(marks))
`,
      out: '[3, 7, 9]\n',
    },
    empty: {
      code: prog`
class Basket:
    def __init__(self):
        self.items = []

    def __len__(self):
        return len(self.items)

b = Basket()
print("full" if b else "empty")
`,
      out: 'empty\n',
    },
  },
  breaks: {
    returns: {
      code: prog`
class Bus:
    def __init__(self, nr):
        self.nr = nr

    def __str__(self):
        print("Bus", self.nr)

print(Bus(42))
`,
      line: 6,
      kind: 'runtime',
      shows: 'Bus 42\nTraceback (most recent call last):\n  File "main.py", line 8, in <module>\n    print(Bus(42))\n    ~~~~~^^^^^^^^^\nTypeError: __str__ returned non-string (type NoneType)',
      match: '__str__ returned non-string (type NoneType)',
      why: '__str__ should not print. It hands a text back, and whoever asked for it prints. Without return it hands back None.',
      fix: prog`
class Bus:
    def __init__(self, nr):
        self.nr = nr

    def __str__(self):
        return f"Bus {self.nr}"

print(Bus(42))
`,
      out: 'Bus 42\n',
    },
    'no-hash': {
      code: prog`
class Seat:
    def __init__(self, nr):
        self.nr = nr

    def __eq__(self, o):
        return self.nr == o.nr

print(len({Seat(7), Seat(7)}))
`,
      line: [8, 5],
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 8, in <module>\n    print(len({Seat(7), Seat(7)}))\n              ^^^^^^^^^^^^^^^^^^\nTypeError: unhashable type: 'Seat'",
      match: "TypeError: unhashable type: 'Seat'",
      why: 'With your own __eq__, Python takes the old hash away, because it no longer fits. Write __hash__ from the same value.',
      fix: prog`
class Seat:
    def __init__(self, nr):
        self.nr = nr

    def __eq__(self, o):
        return self.nr == o.nr

    def __hash__(self):
        return hash(self.nr)

print(len({Seat(7), Seat(7)}))
`,
      out: '1\n',
    },
    'in-place': {
      code: prog`
class Price:
    def __init__(self, r):
        self.r = r

    def __add__(self, o):
        self.r += o.r
        return self

tea = Price(10)
bun = Price(20)
print((tea + bun).r)
print(tea.r)
`,
      line: 6,
      kind: 'wrong',
      shows: '30\n30\n',
      why: 'The + has changed the price of the tea. Nobody expects a + b to change a. Give back a new object.',
      fix: prog`
class Price:
    def __init__(self, r):
        self.r = r

    def __add__(self, o):
        r = self.r + o.r
        return Price(r)

tea = Price(10)
bun = Price(20)
print((tea + bun).r)
print(tea.r)
`,
      out: '30\n10\n',
    },
    'one-shot': {
      code: prog`
class Team:
    def __init__(self, names):
        self.it = iter(names)

    def __iter__(self):
        return self.it

team = Team(["asha", "om"])
print(*team)
print(*team)
`,
      line: [3, 6],
      kind: 'wrong',
      shows: 'asha om\n\n',
      why: 'There is only one iterator, and the first time through uses it up. Keep the names, and make a new iterator in __iter__.',
      fix: prog`
class Team:
    def __init__(self, names):
        self.names = names

    def __iter__(self):
        return iter(self.names)

team = Team(["asha", "om"])
print(*team)
print(*team)
`,
      out: 'asha om\nasha om\n',
    },
  },
  arrange: {
    point: {
      before: 'class Point:',
      lines: ['    def __init__(self, x, y):', '        self.x, self.y = x, y', '    def {{__repr__|__str__}}(self):', '        {{return|print}} f"Point({self.x}, {self.y})"'],
      after: '\nprint([Point(2, 3)])',
      out: '[Point(2, 3)]\n',
    },
    vector: {
      before: 'class Step:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n',
      lines: ['    def {{__add__|__sum__}}(self, other):', '        x = self.x + {{other|self}}.x', '        y = self.y + other.y', '        return {{Step(x, y)|x, y}}'],
      free: [[1, 2]],
      after: '\ns = Step(1, 2) + Step(3, 4)\nprint(s.x, s.y)',
      out: '4 6\n',
    },
  },
  makes: {
    song: {
      starter: 'class Length:\n    def __init__(self, seconds):\n        self.seconds = seconds\n\n    # your code here\n\nx = Length(int(input()))\nprint(x)\nprint([x])\n',
      idiom: 'Inside a repr, write `{self.name!r}`, so that texts keep their quotes.',
    },
    words: {
      starter: 'class Word:\n    def __init__(self, text):\n        self.text = text\n\n    # your code here\n\nwords = [Word(w) for w in input().split()]\nprint(words[0] == words[1], len(set(words)))\n',
      idiom: 'For real text in all languages, use `casefold()`, which goes further than `lower()`.',
    },
    fraction: {
      starter: 'from math import gcd\n\nclass Frac:\n    def __init__(self, top, bottom):\n        self.top = top\n        self.bottom = bottom\n\n    def __repr__(self):\n        return f"{self.top}/{self.bottom}"\n\n    # your code here: __add__ and __lt__\n\na, b = (Frac(*map(int, p.split("/"))) for p in input().split())\nprint(a + b)\nprint(min(a, b))\n',
      idiom: 'Bring it to lowest terms in `__init__`: then every Frac is, wherever it comes from.',
    },
    matrix: {
      starter: 'class Table:\n    def __init__(self):\n        self._cells = {}\n\n    # your code here: __getitem__, __setitem__, __len__\n\nt = Table()\nfor _ in range(int(input())):\n    row, col, v = map(int, input().split())\n    t[row, col] = v\nrow, col = map(int, input().split())\nprint(t[row, col], t[99, 99], len(t))\n',
      idiom: 'NumPy and pandas use the same trick for `table[2, 1]`: the key is a tuple.',
    },
  },
}
export default pack
