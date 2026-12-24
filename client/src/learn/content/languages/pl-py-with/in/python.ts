import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* with. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-wit-door': prog`
class Door:
    def __enter__(self): # @enter
        print("open")
        return self
    def __exit__(self, *info): # @exit
        print("close")

with Door():             # @enter,exit
    print("one")         # @one
    step_two()  # error: {=e} @two
# below the block   @after
`,
    'pl-py-wit-error': prog`
class Ignore:            # @start
    # __init__ keeps self.kind
    # __enter__ does nothing
    def __exit__(self, kind, # @told
                 error, trace):
        if kind is None:
            return False
        return issubclass( # @answer
            kind, self.kind)

with Ignore(KeyError):
    work()  # raises {=e} @body
print("goes on")         # @after
`,
    'pl-py-wit-halves': prog`
@contextmanager
def tag(name):           # @start
    print(f"<{name}>")   # @in
    yield                # @body
    print(f"</{name}>")  # @out

with tag("{=t}"):        # @in,out
    print("News")        # @body
# no class needed   @after
`,
  },
  syntax: {
    two: [
      'class Door:\n    def ',
      ['__enter__(self)', 'on the way in'],
      ':\n        print("open")\n        ',
      ['return self', 'this is what as gets'],
      '\n\n    def ',
      ['__exit__(self, kind, error, trace)', 'on every way out'],
      ':\n        print("close")\n\nwith Door() ',
      ['as d', 'a name for the block'],
      ':\n    ...',
    ],
    exit: [
      'def __exit__(self, ',
      ['kind', 'the class of the error, or None'],
      ', ',
      ['error', 'the error object itself'],
      ', ',
      ['trace', 'where it happened'],
      '):\n    self.close()\n    ',
      ['return kind is KeyError', 'True stops the error, all else lets it go on'],
    ],
    cm: [
      'from contextlib import contextmanager\n\n',
      ['@contextmanager', 'makes a with-door out of a generator'],
      '\ndef door():\n    print("open")\n    ',
      ['try', 'an error of the block comes out at yield'],
      ':\n        ',
      ['yield', 'here the block runs'],
      '\n    ',
      ['finally', 'in every case'],
      ':\n        print("close")',
    ],
  },
  bridge: {},
  labs: {
    'return-too': {
      code: prog`
class Door:
    def __enter__(self):
        print("in", end=" ")

    def __exit__(self, *info):
        print("out", end=" ")

def f():
    with Door():
        return 5

print(f())
`,
      out: 'in out 5\n',
    },
    suppress: {
      code: prog`
from contextlib import suppress

with suppress(KeyError):
    print("a", end=" ")
    {}["x"]
    print("b", end=" ")
print("c")
`,
      out: 'a c\n',
    },
    nested: {
      code: prog`
from contextlib import contextmanager

@contextmanager
def tag(name):
    print(f"<{name}>", end="")
    yield
    print(f"</{name}>", end="")

with tag("a"), tag("b"):
    print("x", end="")
`,
      out: '<a><b>x</b></a>',
    },
  },
  breaks: {
    'no-self': {
      code: prog`
class Box:
    def __init__(self, content):
        self.content = content

    def __enter__(self):
        self.is_open = True

    def __exit__(self, *info):
        self.is_open = False

with Box("tea") as b:
    print(b.content)
`,
      line: [6, 5],
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 12, in <module>\n    print(b.content)\n          ^^^^^^^^^\nAttributeError: 'NoneType' object has no attribute 'content'",
      match: "AttributeError: 'NoneType' object has no attribute 'content'",
      why: 'as gets what __enter__ gives back. Without a return, that is None. It nearly always ends with return self.',
      fix: prog`
class Box:
    def __init__(self, content):
        self.content = content

    def __enter__(self):
        self.is_open = True
        return self

    def __exit__(self, *info):
        self.is_open = False

with Box("tea") as b:
    print(b.content)
`,
      out: 'tea\n',
    },
    'eats-all': {
      code: prog`
class Log:
    def __enter__(self):
        return self

    def __exit__(self, kind, error, trace):
        return True

try:
    with Log():
        price = int("ten")
except ValueError:
    print("the price is no number")
`,
      line: 6,
      kind: 'wrong',
      shows: '',
      why: 'return True stops every error, even the ones nobody thought of. Leave it out, and the error goes on.',
      fix: prog`
class Log:
    def __enter__(self):
        return self

    def __exit__(self, kind, error, trace):
        return False

try:
    with Log():
        price = int("ten")
except ValueError:
    print("the price is no number")
`,
      out: 'the price is no number\n',
    },
    'no-finally': {
      code: prog`
from contextlib import contextmanager

mode = "normal"

@contextmanager
def loud():
    global mode
    mode = "loud"
    yield
    mode = "normal"

try:
    with loud():
        int("x")
except ValueError:
    print(mode)
`,
      line: [10, 9],
      kind: 'wrong',
      shows: 'loud\n',
      why: 'The error comes out of the yield, and the line behind it never runs. Put try around the yield, and the way back in finally.',
      fix: prog`
from contextlib import contextmanager

mode = "normal"

@contextmanager
def loud():
    global mode
    mode = "loud"
    try:
        yield
    finally:
        mode = "normal"

try:
    with loud():
        int("x")
except ValueError:
    print(mode)
`,
      out: 'normal\n',
    },
  },
  arrange: {
    lamp: {
      before: 'class Lamp:\n    on = False',
      lines: ['    def {{__enter__|__init__}}(self):', '        self.on = True', '        return {{self|True}}', '    def {{__exit__|__del__}}(self, *info):', '        self.on = False'],
      after: '\nwith Lamp() as lamp:\n    print(lamp.on, end=" ")\nprint(lamp.on)',
      out: 'True False\n',
    },
    title: {
      before: 'from contextlib import contextmanager\n',
      lines: ['@{{contextmanager|property}}', 'def frame():', '    print("---")', '    {{yield|return}}', '    print("---")'],
      after: '\nwith frame():\n    print("hi")',
      out: '---\nhi\n---\n',
    },
  },
  makes: {
    undo: {
      starter: 'import sys\n\nclass Account:\n    def __init__(self, balance):\n        self.balance = balance\n\n    def add(self, n):\n        if self.balance + n < 0:\n            raise ValueError("too little money")\n        self.balance += n\n\nclass Transaction:\n    def __init__(self, account):\n        self.account = account\n\n    def __enter__(self):\n        return self  # your code here\n\n    def __exit__(self, kind, error, trace):\n        pass  # and here\n\nacc = Account(int(input()))\nfor line in sys.stdin:\n    try:\n        with Transaction(acc):\n            for n in line.split():\n                acc.add(int(n))\n        print("ok", acc.balance)\n    except ValueError:\n        print("undone", acc.balance)\n',
      idiom: 'Databases work this way: `with conn:` in sqlite3 commits, or rolls back after an error.',
    },
    report: {
      starter: 'import sys\n\nclass Step:\n    def __init__(self, name):\n        self.name = name\n\n    def __enter__(self):\n        return self\n\n    def __exit__(self, kind, error, trace):\n        print(f"{self.name}: ok")  # your code here\n\ntry:\n    for i, line in enumerate(sys.stdin, 1):\n        with Step(f"line {i}"):\n            parts = line.split()\n            print(int(parts[0]) / int(parts[1]))\n    print("done")\nexcept IndexError:\n    print("stopped")\n',
      idiom: 'Name the errors you stop. Whatever you did not think of should stay loud.',
    },
    indent: {
      starter: 'from contextlib import contextmanager\n\ndepth = 0\n\ndef say(text):\n    print("  " * depth + text)\n\n@contextmanager\ndef section(name):\n    yield  # your code here\n\nword = input()\nwith section("trip"):\n    try:\n        with section("pack"):\n            say("shirt")\n            if word == "bad":\n                raise ValueError\n            say(word)\n        say("bus")\n    except ValueError:\n        say("oh no")\nsay("home")\n',
      idiom: 'Write `try`, `yield`, `finally` first, and only then fill in the rest.',
    },
  },
}
export default pack
