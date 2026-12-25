import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Properties and dataclasses. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-dat-prop': prog`
class Rect:
    # __init__ keeps w and h
    @property
    def area(self):      # @call,again
        return self.w * self.h

r = Rect({=w}, 3)        # @start
print(r.area)            # @show
r.w = {=k}               # @change
print(r.area)            # @again
`,
    'pl-py-dat-setter': prog`
class Temp:
    @property
    def c(self):
        return self._c

    @c.setter
    def c(self, v):      # @in
        if v < -273:
            raise ValueError(v) # @refuse
        self._c = v      # @store

t = Temp()               # @start
for v in [{=a}]:
    try:
        t.c = v          # @in
    except ValueError:
        print("refused") # @refuse
# same way to write it   @after
`,
    'pl-py-dat-made': prog`
@dataclass               # @init,repr,eq
class Item:
    name: str            # @read
    price: int           # @read

a = Item("{=n}", {=p})
print(a)                 # @show
b = Item("{=n}", {=p})
print(a == b)            # @same
`,
    'pl-py-dat-factory': prog`
@dataclass
class Cart:
    items: list = field(
        default_factory=list) # @start

a = Cart()               # @first
b = Cart()               # @second
a.items.append("{=x}")   # @put
print(a.items, b.items)  # @after
`,
  },
  syntax: {
    prop: [
      'class Rect:\n    ...\n    ',
      ['@property', 'read it without brackets'],
      '\n    def ',
      ['area(self)', 'only self; there is no place for more'],
      ':\n        return self.w * self.h\n\n',
      ['r.area', 'runs the method'],
    ],
    setter: [
      '@property\ndef c(self):\n    ',
      ['return self._c', 'the value lives under another name'],
      '\n\n',
      ['@c.setter', 'the way in for the same name'],
      '\ndef ',
      ['c', 'the same name again'],
      '(self, value):\n    if value < -273:\n        ',
      ['raise ValueError("too cold")', 'refuse, before anything is stored'],
      '\n    self._c = value',
    ],
    data: [
      'from dataclasses import dataclass\n\n',
      ['@dataclass', 'writes __init__, __repr__ and __eq__'],
      '\nclass Item:\n    ',
      ['name: str', 'a field, with a note on its type'],
      '\n    price: int\n    ',
      ['count: int = 1', 'with a default; these come last'],
      '\n\n    def total(self):\n        ',
      ['return self.price * self.count', 'your own methods as always'],
    ],
    fields: [
      '@dataclass(',
      ['frozen=True', 'no changes later; it can be a key'],
      ')\nclass Trip:\n    place: str\n    stops: list = ',
      ['field(default_factory=list)', 'a new list for each object'],
      '\n\n    def ',
      ['__post_init__', 'runs at the end of __init__'],
      '(self):\n        if not self.place:\n            raise ValueError("no place")',
    ],
  },
  bridge: {},
  labs: {
    'no-brackets': {
      code: prog`
class User:
    def __init__(self, a, b):
        self.a = a
        self.b = b

    @property
    def full(self):
        return (self.a + " "
                + self.b)

u = User("Asha", "Rao")
print(u.full)
`,
      out: 'Asha Rao\n',
    },
    'init-too': {
      code: prog`
class Person:
    def __init__(self, age):
        self.age = age

    @property
    def age(self):
        return self._age

    @age.setter
    def age(self, value):
        if value < 0:
            raise ValueError(
                "too small")
        self._age = value

try:
    Person(-5)
except ValueError as e:
    print(e)
`,
      out: 'too small\n',
    },
    sort: {
      code: prog`
from dataclasses import dataclass

@dataclass(order=True)
class Card:
    rank: int
    suit: str

a = Card(9, "H")
b = Card(2, "S")
print(min(a, b))
`,
      out: "Card(rank=2, suit='S')\n",
    },
    'frozen-key': {
      code: prog`
from dataclasses import dataclass

@dataclass(frozen=True)
class Point:
    x: int
    y: int

names = {Point(1, 2): "home"}
print(names[Point(1, 2)])
`,
      out: 'home\n',
    },
  },
  breaks: {
    stale: {
      code: prog`
class Cart:
    def __init__(self, costs):
        self.costs = costs
        self.total = sum(costs)

cart = Cart([10])
cart.costs.append(20)
print(cart.total)
`,
      line: 4,
      kind: 'wrong',
      shows: '10\n',
      why: 'The total was worked out once, for one price. Values that follow from others belong in a property.',
      fix: prog`
class Cart:
    def __init__(self, costs):
        self.costs = costs

    @property
    def total(self):
        return sum(self.costs)

cart = Cart([10])
cart.costs.append(20)
print(cart.total)
`,
      out: '30\n',
    },
    endless: {
      code: prog`
class Radio:
    @property
    def level(self):
        return self._level

    @level.setter
    def level(self, v):
        self.level = min(v, 9)

r = Radio()
r.level = 7
print(r.level)
`,
      line: 8,
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 11, in <module>\n    r.level = 7\n    ^^^^^^^\n  File "main.py", line 8, in level\n    self.level = min(v, 9)\n    ^^^^^^^^^^\n  [Previous line repeated 995 more times]\n  …\nRecursionError: maximum recursion depth exceeded',
      match: 'RecursionError: maximum recursion depth exceeded',
      why: 'self.level = … calls the setter, which calls the setter. The value itself needs another name: self._level.',
      fix: prog`
class Radio:
    @property
    def level(self):
        return self._level

    @level.setter
    def level(self, v):
        self._level = min(v, 9)

r = Radio()
r.level = 7
print(r.level)
`,
      out: '7\n',
    },
    'no-type': {
      code: prog`
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    price = 0

print(Book("Malgudi Days"))
`,
      line: 6,
      kind: 'wrong',
      shows: "Book(title='Malgudi Days')\n",
      why: 'Without a type it is no field, only a value of the class, and dataclass passes over it without a word. Write price: int = 0.',
      fix: prog`
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    price: int = 0

print(Book("Malgudi Days"))
`,
      out: "Book(title='Malgudi Days', price=0)\n",
    },
    mutable: {
      code: prog`
from dataclasses import dataclass

@dataclass
class Team:
    names: list = []

print(Team())
`,
      line: 5,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 3, in <module>\n    @dataclass\n     ^^^^^^^^^\n  …\nValueError: mutable default <class 'list'> for field names is not allowed: use default_factory",
      match: "ValueError: mutable default <class 'list'> for field names is not allowed: use default_factory",
      why: 'All teams would share this one list. dataclass knows the trap and stops you. Give it the recipe instead.',
      fix: prog`
from dataclasses import dataclass, field

@dataclass
class Team:
    names: list = field(
        default_factory=list)

print(Team())
`,
      out: 'Team(names=[])\n',
    },
  },
  arrange: {
    adult: {
      before: 'class Person:\n    def __init__(self, age):\n        self.age = age\n',
      lines: ['    {{@property|@classmethod}}', '    def may_vote(self):', '        return self.age {{>=|>}} 18'],
      after: '\nprint(Person(18).may_vote)',
      out: 'True\n',
    },
    trip: {
      before: 'from dataclasses import dataclass\n',
      lines: ['{{@dataclass|@property}}', 'class Trip:', '    {{place: str|place = str}}', '    days: int = 1'],
      after: '\nprint(Trip("Goa"))',
      out: "Trip(place='Goa', days=1)\n",
    },
  },
  makes: {
    marks: {
      starter: 'class Report:\n    def __init__(self):\n        self.marks = []\n\n    # your code here: average and best\n    average = 0\n    best = 0\n\nr = Report()\nprint(r.average, r.best)\nfor m in input().split():\n    r.marks.append(int(m))\n    print(r.average, r.best)\n',
      idiom: 'A property should be quick and change nothing. For anything else, write a method.',
    },
    'both-ways': {
      starter: 'import sys\n\nclass Temp:\n    def __init__(self):\n        self.c = 0.0\n\n    # your code here: the property f, with a setter\n    f = 0.0\n\nt = Temp()\nfor line in sys.stdin:\n    unit, value = line.split()\n    if unit == "c":\n        t.c = float(value)\n    else:\n        t.f = float(value)\n    print(f"{t.c:.1f} {t.f:.1f}")\n',
      idiom: 'Store a fact once, and work out its other forms. Two stored copies will differ one day.',
    },
    orders: {
      starter: 'import sys\nfrom dataclasses import dataclass\n\n@dataclass\nclass Order:\n    item: str\n    # your code here\n\ntotal = 0\nfor line in sys.stdin:\n    item, *rest = line.split()\n    order = Order(item)\n    print(order)\nprint(total)\n',
      idiom: '`Order(item, *map(int, rest))` fills the fields and leaves the default where nothing was given.',
    },
    route: {
      starter: 'from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Pos:\n    x: int\n    y: int\n\n    def step(self, d):\n        return self  # your code here\n\npos = Pos(0, 0)\nfor d in input():\n    pos = pos.step(d)\nprint(pos, 1)\n',
      idiom: 'Methods that give back a new object, and never change the old one, fit frozen classes well.',
    },
  },
}
export default pack
