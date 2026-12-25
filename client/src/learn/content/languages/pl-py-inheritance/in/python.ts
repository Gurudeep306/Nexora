import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Inheritance. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-inh-up': prog`
class Animal:
    def eat(self): ...
    def sleep(self): ...

class Dog(Animal):   # @start
    def bark(self): ...
    def eat(self): ...

d = Dog()
d.{=m}()             # @look,found
# child first   @after
`,
    'pl-py-inh-super': prog`
class Person:
    def __init__(self, name): # @super
        self.name = name  # @parent

class Teacher(Person):
    def __init__(self,    # @call
                 name, s):
        super().__init__(name) # @super
        self.subject = s  # @own

t = Teacher("{=n}",       # @call
            "{=s}")       # @after
`,
    'pl-py-inh-mro': prog`
class A:
    def go(self): print("A") # @run
class B(A):
    def go(self):
        print("B")
        super().go()      # @run
class C(A):
    def go(self):
        print("C")
        super().go()
class D(B, C):       # @start,line
    def go(self):
        print("D")
        super().go()

{=c}().go()          # @run
# once each   @after
`,
    'pl-py-inh-has': prog`
class Engine:
    # __init__ keeps self.kw
    def start(self):      # @pass
        self.on = True

class Car:
    def __init__(self, engine):
        self.engine = engine # @car
    def start(self):      # @start
        self.engine.start() # @pass

e = Engine({=k})          # @engine
c = Car(e)                # @car
c.start()                 # @start
c.engine = Motor(150)     # @swap
`,
  },
  syntax: {
    child: [
      'class Animal:\n    def eat(self): ...\n\nclass ',
      ['Dog(Animal)', 'Dog has all that Animal has'],
      ':\n    ',
      ['def bark(self): ...', 'something new'],
      '\n    ',
      ['def eat(self): ...', 'the same name: this one counts for dogs'],
    ],
    super: [
      'class Teacher(Person):\n    def __init__(self, name, subject):\n        ',
      ['super().__init__(name)', 'first the part of the parent'],
      '\n        ',
      ['self.subject = subject', 'then what is new'],
      '\n\n    def hello(self):\n        return ',
      ['super().hello()', 'the answer of the parent'],
      ' + ", class!"',
    ],
    two: [
      'class Title(',
      ['Stars, Upper', 'small parts with one job, asked first'],
      ', ',
      ['Plain', 'the real base class, last'],
      '):\n    pass\n\n',
      ['Title.__mro__', 'the line Python goes along'],
    ],
    ask: [
      ['isinstance(d, Dog)', 'is d a Dog, or a child of Dog?'],
      '\n',
      ['isinstance(x, (int, float))', 'one of these?'],
      '\n',
      ['issubclass(Dog, Animal)', 'the same for two classes'],
      '\n',
      ['type(d) is Dog', 'exactly Dog; children do not count'],
    ],
  },
  bridge: {},
  labs: {
    'which-name': {
      code: prog`
class Animal:
    kind = "a thing"

    def hello(self):
        print("I am", self.kind)

class Dog(Animal):
    kind = "a dog"

Dog().hello()
`,
      out: 'I am a dog\n',
    },
    more: {
      code: prog`
class Person:
    def greet(self):
        return "Hello"

class Teacher(Person):
    def greet(self):
        hi = super().greet()
        return hi + ", class!"

print(Teacher().greet())
`,
      out: 'Hello, class!\n',
    },
    'left-first': {
      code: prog`
class Bird:
    def sound(self):
        return "quack"

class Swimmer:
    def sound(self):
        return "splash"

class Duck(Bird, Swimmer):
    pass

print(Duck().sound())
`,
      out: 'quack\n',
    },
    'bool-int': {
      code: prog`
print(isinstance(True, int),
      True + 1)
`,
      out: 'True 2\n',
    },
  },
  breaks: {
    'lost-method': {
      code: prog`
class Animal:
    def __init__(self, name):
        self.name = name

class Cat:
    pass

print(Cat("Mia").name)
`,
      line: 5,
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 8, in <module>\n    print(Cat("Mia").name)\n          ~~~^^^^^^^\nTypeError: Cat() takes no arguments',
      match: 'TypeError: Cat() takes no arguments',
      why: 'Nothing says that a Cat is an Animal. Without the brackets, its only parent is object, whose __init__ takes no name.',
      fix: prog`
class Animal:
    def __init__(self, name):
        self.name = name

class Cat(Animal):
    pass

print(Cat("Mia").name)
`,
      out: 'Mia\n',
    },
    'no-super': {
      code: prog`
class Person:
    def __init__(self, name):
        self.name = name

class Student(Person):
    def __init__(
            self, name, grade):
        self.grade = grade

s = Student("Om", 9)
print(s.name, s.grade)
`,
      line: [8, 6],
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 11, in <module>\n    print(s.name, s.grade)\n          ^^^^^^\nAttributeError: 'Student' object has no attribute 'name'",
      match: "AttributeError: 'Student' object has no attribute 'name'",
      why: 'The __init__ of Student replaces the one of Person, which never runs. Call it with super().',
      fix: prog`
class Person:
    def __init__(self, name):
        self.name = name

class Student(Person):
    def __init__(
            self, name, grade):
        super().__init__(name)
        self.grade = grade

s = Student("Om", 9)
print(s.name, s.grade)
`,
      out: 'Om 9\n',
    },
    'wrong-side': {
      code: prog`
class Plain:
    def text(self):
        return "a nice list"

class Loud:
    def text(self):
        t = super().text()
        return t.upper()

class Note(Plain, Loud):
    pass

print(Note().text())
`,
      line: 10,
      kind: 'wrong',
      shows: 'a nice list\n',
      why: 'Plain stands first and answers at once. Loud never gets its turn. The part that changes something goes to the left.',
      fix: prog`
class Plain:
    def text(self):
        return "a nice list"

class Loud:
    def text(self):
        t = super().text()
        return t.upper()

class Note(Loud, Plain):
    pass

print(Note().text())
`,
      out: 'A NICE LIST\n',
    },
    'type-is': {
      code: prog`
class Dog: pass
class Puppy(Dog): pass
class Cat: pass

pets = [Dog(), Puppy(), Cat()]
dogs = [p for p in pets
        if type(p) is Dog]
print(len(dogs))
`,
      line: 7,
      kind: 'wrong',
      shows: '1\n',
      why: 'type(p) is Dog is true only for exactly Dog. isinstance counts the children, too.',
      fix: prog`
class Dog: pass
class Puppy(Dog): pass
class Cat: pass

pets = [Dog(), Puppy(), Cat()]
dogs = [p for p in pets
        if isinstance(p, Dog)]
print(len(dogs))
`,
      out: '2\n',
    },
  },
  arrange: {
    savings: {
      before: 'class Account:\n    def __init__(self, balance):\n        self.balance = balance\n',
      lines: ['class Savings({{Account|Bank}}):', '    def __init__(self, balance, rate):', '        {{super()|self}}.__init__(balance)', '        self.interest = self.balance * rate // 100'],
      after: '\ns = Savings(100, 5)\nprint(s.balance, s.interest)',
      out: '100 5\n',
    },
    stack: {
      lines: ['class Stack:', '    def __init__(self):', '        self._items = {{[]|list}}', '    def push(self, x):', '        self._items.append(x)', '    def pop(self):', '        return self._items.{{pop()|pop(0)}}'],
      after: '\ns = Stack()\ns.push(1)\ns.push(2)\nprint(s.pop())',
      out: '2\n',
    },
  },
  makes: {
    shapes: {
      starter: 'import math\nimport sys\n\nclass Shape:\n    def __init__(self, size):\n        self.size = size\n\n    def describe(self):\n        return "a shape"  # your code here\n\nclass Square(Shape):\n    pass  # your code here\n\nclass Circle(Shape):\n    pass  # your code here\n\nkinds = {"square": Square, "circle": Circle}\nfor line in sys.stdin:\n    kind, size = line.split()\n    print(kinds[kind](int(size)).describe())\n',
      idiom: 'A class is a value: the dict `kinds` replaces a row of if and elif.',
    },
    'loud-list': {
      starter: 'class Marks(list):\n    def append(self, x):\n        super().append(x)  # your code here\n\nmarks = Marks()\nfor x in input().split():\n    marks.append(int(x))\nprint(marks, sum(marks))\n',
      idiom: 'In a real program, raise a ValueError instead of printing: then nobody overlooks it.',
    },
    mixins: {
      starter: 'class Plain:\n    def __init__(self, s):\n        self.s = s\n\n    def text(self):\n        return self.s\n\n# your code here: Upper and Stars\n\nclass Title(Plain):  # and here\n    pass\n\nprint(Title(input()).text())\nprint(*[c.__name__ for c in Title.__mro__[1:-1]])\n',
      idiom: 'Give such classes a name that ends in Mixin, so that nobody makes an object of them alone.',
    },
    playlist: {
      starter: 'import sys\nfrom collections import deque\n\nclass Player:\n    def __init__(self):\n        self._songs = deque()\n\n    def add(self, song):\n        pass  # your code here\n\n    def next(self):\n        return "silence"  # your code here\n\np = Player()\nfor line in sys.stdin:\n    what, *song = line.split()\n    if what == "add":\n        p.add(song[0])\n    else:\n        print(p.next())\n',
      idiom: 'The deque is a detail inside. You can exchange it without touching any code that uses Player.',
    },
  },
}
export default pack
