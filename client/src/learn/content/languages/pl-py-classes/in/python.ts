import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Classes and objects. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-cls-self': prog`
class Dog:
    def __init__(self, name): # @new
        self.name = name  # @init
        self.food = 0     # @init
    def eat(self):        # @call
        self.food += 1    # @eat

a = Dog("{=p}")           # @named
b = Dog("{=q}")           # @both
b.eat()                   # @call
print(a.food, b.food)     # @after
`,
    'pl-py-cls-lookup': prog`
class Car:
    wheels = 4       # @start

a, b = Car(), Car()  # @start
print(a.wheels)      # @miss,class
a.wheels = {=w}      # @write
print(a.wheels)      # @own
print(b.wheels)      # @other
# object, then class   @after
`,
    'pl-py-cls-kinds': prog`
class Time:
    # __init__(self, h, m) …
    @classmethod
    def from_text(cls, text): # @cls
        h, m = text.split(":") # @split
        return cls(int(h),   # @make
                   int(m))
    def minutes(self):    # @self
        return (self.h * 60  # @self
                + self.m)

t = Time.from_text("{=s}") # @start
print(t.minutes())        # @after
`,
    'pl-py-cls-hidden': prog`
class Card:
    def __init__(self):
        self._owner = "Om" # @one
        self.__pin = {=p}  # @two

c = Card()
print(c._owner)      # @look
print(hasattr(c, "__pin")) # @fail
print(c._Card__pin)  # @still
`,
  },
  syntax: {
    class: [
      'class ',
      ['Dog', 'class names begin with a capital letter'],
      ':\n    def ',
      ['__init__', 'runs by itself for each new object'],
      '(',
      ['self', 'the new object; Python fills it in'],
      ', name):\n        ',
      ['self.name = name', 'keeps the name in this object'],
      '\n\n    def bark(self):\n        print(self.name)\n\na = ',
      ['Dog("Moti")', 'makes an object; no word "new"'],
      '\n',
      ['a.bark()', 'the same as Dog.bark(a)'],
    ],
    levels: [
      'class Shop:\n    ',
      ['tax = 5', 'in the class: one for all objects'],
      '\n\n    def __init__(self):\n        ',
      ['self.items = []', 'in the object: a new list each time'],
      '\n\n',
      ['Shop.tax = 18', 'changes it for all'],
      '\n',
      ['a.tax = 0', 'gives a its own; the class stays'],
    ],
    three: [
      'class Time:\n    ',
      ['def minutes(self):', 'works on one object'],
      ' ...\n\n    ',
      ['@classmethod', 'the class comes in, not an object'],
      '\n    def from_text(',
      ['cls', 'the class: cls(…) makes an object'],
      ', text): ...\n\n    ',
      ['@staticmethod', 'nothing comes in by itself'],
      '\n    def is_valid(text): ...',
    ],
    signs: [
      'self.',
      ['name', 'for everybody'],
      '\nself.',
      ['_balance', 'one: for this class only, please'],
      '\nself.',
      ['__pin', 'two: stored under another name, to avoid clashes'],
      '\n',
      ['__init__', 'two on both sides: made by Python'],
    ],
  },
  bridge: {},
  labs: {
    'two-names': {
      code: prog`
class Counter:
    def __init__(self):
        self.n = 0

    def click(self):
        self.n += 1

a = Counter()
b = a
a.click()
b.click()
print(a.n)
`,
      out: '2\n',
    },
    raise: {
      code: prog`
class Shop:
    tax = 12

a, b = Shop(), Shop()
a.tax = 5
Shop.tax = 18
print(a.tax, b.tax)
`,
      out: '5 18\n',
    },
    who: {
      code: prog`
class Pizza:
    @classmethod
    def kind(cls):
        return cls.__name__

    @staticmethod
    def price(size):
        return size * 3

print(Pizza.kind(),
      Pizza.price(3))
`,
      out: 'Pizza 9\n',
    },
    typo: {
      code: prog`
class Game:
    def __init__(self):
        self.__score = 0

    def show(self):
        print(self.__score)

g = Game()
g.__score = 99
g.show()
`,
      out: '0\n',
    },
  },
  breaks: {
    'no-self': {
      code: prog`
class Dog:
    def bark():
        print("Woof")

moti = Dog()
moti.bark()
`,
      line: 2,
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 6, in <module>\n    moti.bark()\n    ~~~~~~~~~^^\nTypeError: Dog.bark() takes 0 positional arguments but 1 was given',
      match: 'takes 0 positional arguments but 1 was given',
      why: 'You gave nothing, but Python did: the object before the dot. bark needs a place for it, self.',
      fix: prog`
class Dog:
    def bark(self):
        print("Woof")

moti = Dog()
moti.bark()
`,
      out: 'Woof\n',
    },
    'one-list': {
      code: prog`
class Basket:
    items = []

    def add(self, x):
        self.items.append(x)

a, b = Basket(), Basket()
a.add("milk")
print(b.items)
`,
      line: 2,
      kind: 'wrong',
      shows: "['milk']\n",
      why: 'The list stands in the class, so there is only one. append changes it for everybody. Make a new list in __init__.',
      fix: prog`
class Basket:
    def __init__(self):
        self.items = []

    def add(self, x):
        self.items.append(x)

a, b = Basket(), Basket()
a.add("milk")
print(b.items)
`,
      out: '[]\n',
    },
    bare: {
      code: prog`
class Rect:
    def __init__(self, w, h):
        self.area = w * h

    def from_text(cls, text):
        w, h = text.split("x")
        return cls(int(w),
                   int(h))

r = Rect.from_text("3x4")
print(r.area)
`,
      line: 5,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 10, in <module>\n    r = Rect.from_text(\"3x4\")\nTypeError: Rect.from_text() missing 1 required positional argument: 'text'",
      match: "missing 1 required positional argument: 'text'",
      why: '"3x4" went into cls, and text got nothing. Only with @classmethod above it does Python fill in the class.',
      fix: prog`
class Rect:
    def __init__(self, w, h):
        self.area = w * h

    @classmethod
    def from_text(cls, text):
        w, h = text.split("x")
        return cls(int(w),
                   int(h))

r = Rect.from_text("3x4")
print(r.area)
`,
      out: '12\n',
    },
    misspelled: {
      code: prog`
class Person:
    def __init__(self, age):
        self.age = age

asha = Person(19)
asha.aeg = 20
print(asha.age)
`,
      line: 6,
      kind: 'wrong',
      shows: '19\n',
      why: 'Writing to a name that does not exist simply makes it. Now asha has an age and an aeg, and nobody complains.',
      fix: prog`
class Person:
    def __init__(self, age):
        self.age = age

asha = Person(19)
asha.age = 20
print(asha.age)
`,
      out: '20\n',
    },
  },
  arrange: {
    lamp: {
      lines: ['class Lamp:', '    def {{__init__|init}}(self):', '        self.on = False', '    def press({{self|lamp}}):', '        self.on = {{not self.on|not on}}'],
      after: '\nlamp = Lamp()\nlamp.press()\nprint(lamp.on)',
      out: 'True\n',
    },
    from: {
      before: 'class Price:\n    def __init__(self, amount):\n        self.amount = amount\n',
      lines: ['    @{{classmethod|staticmethod}}', '    def from_text(cls, text):', '        amount = int(text.split()[1])', '        return {{cls|self}}(amount)'],
      after: '\np = Price.from_text("Rs 250")\nprint(p.amount)',
      out: '250\n',
    },
  },
  makes: {
    account: {
      starter: 'import sys\n\nclass Account:\n    def __init__(self):\n        self.balance = 0\n\n    def deposit(self, n):\n        pass  # your code here\n\n    def withdraw(self, n):\n        return False  # your code here\n\nacc = Account()\nfor line in sys.stdin:\n    what, n = line.split()\n    if what == "in":\n        acc.deposit(int(n))\n    else:\n        print("ok" if acc.withdraw(int(n)) else "no")\nprint(acc.balance)\n',
      idiom: 'Larger programs raise an exception for "too little money", so that nobody can overlook the answer.',
    },
    tickets: {
      starter: 'class Ticket:\n    made = 0\n\n    def __init__(self, name):\n        self.name = name\n        self.number = 0  # your code here\n\nfor name in input().split():\n    t = Ticket(name)\n    print(t.number, t.name)\nprint("made:", Ticket.made)\n',
      idiom: 'Many write `_numbers = itertools.count(1)` in the class and `next(self._numbers)` in `__init__`.',
    },
    clock: {
      starter: 'class Time:\n    def __init__(self, h, m):\n        self.h = h\n        self.m = m\n\n    @classmethod\n    def from_text(cls, text):\n        return cls(0, 0)  # your code here\n\n    def plus(self, minutes):\n        return self  # your code here\n\n    def text(self):\n        return f"{self.h}:{self.m}"\n\nstart, minutes = input().split()\nt = Time.from_text(start)\nlater = t.plus(int(minutes))\nprint(t.text(), later.text())\n',
      idiom: 'plus gives a new object and leaves the old one alone, as texts, numbers and dates do.',
    },
    lock: {
      starter: 'class Lock:\n    def __init__(self, pin):\n        self._pin = pin\n\n    def try_pin(self, p):\n        return "wrong"  # your code here\n\nlock = Lock(input())\nfor p in input().split():\n    print(lock.try_pin(p))\n',
      idiom: 'Outside code calls `try_pin` and never touches `_wrong`. So the rule cannot be broken by accident.',
    },
  },
}
export default pack
