import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-scope-blocks': prog`
total = 0                        # @start
for i in range(1, {=n} + 1):     # @loop
    square = i * i               # @square
    total += square              # @add
print(total)                     # @done`,
    'pl-scope-global': prog`
till = 0                         # @start

def sell(price):                 # @call
    global till
    till += price                # @add

sell({=a})                       # @sale1
sell({=b})                       # @sale2
print(till)                      # @done`,
    'pl-scope-shadow': prog`
x = {=outer}                     # @outer

def show():
    x = {=inner}                 # @inner
    print(x)                     # @use

show()                           # @leave
print(x)                         # @after`,
    'pl-scope-life': prog`
def tick():
    fresh = 0                    # @call
    fresh += 1
    tick.kept += 1               # @inc
    print(fresh, tick.kept)      # @ret

tick.kept = 0                    # @start
for _ in range({=calls}):
    tick()                       # @done`,
    'pl-scope-lookup': prog`
x, total = 1, 7                  # @room2

def outer():
    x, w = 2, 5                  # @room1
    def inner():
        y = 3                    # @room0
        print({=name})           # @start,found,search,error
    inner()

outer()`,
  },
  syntax: {
    blocks: [
      'for ',
      ['i', 'joins the room around the loop'],
      ' in range(1, 4):\n    ',
      ['square', 'joins it too, and stays afterwards'],
      ' = i * i\n',
      ['print(square)', 'works: it prints 9'],
    ],
    globals: [
      ['till = 0', 'outside every function: shared by all'],
      '\n\ndef sell(',
      ['price', 'local: one for each call'],
      '):\n    ',
      ['global till', 'here, till means the shared one'],
      '\n    ',
      ['till += price', 'changes the shared one'],
    ],
    shadowing: [
      'best = 0\n\ndef own():\n    ',
      ['best = 9', 'assigned in a function: a new, local best'],
      '\n\ndef change():\n    ',
      ['global best', 'no new one: use the outer best'],
      '\n    best = 9',
    ],
    lifetime: [
      ['tick.kept', 'a value stored on the function itself'],
      ' = ',
      ['0', 'set once, after the def'],
      '\n\ndef tick():\n    fresh = ',
      ['0', 'set again at every call'],
    ],
    lookup: [
      ['print', 'built in'],
      '(',
      ['total', 'found in the program'],
      ' + ',
      ['w', 'found in the outer function'],
      ' + ',
      ['y', 'found in this function'],
      ')',
    ],
  },
  bridge: {
    blocks: {
      code: prog`
total = 0
for i in range(1, 4):
    square = i * i
    total += square`,
      rows: {
        end: { code: 'square', look: 'square', means: 'stays', note: 'Still there after the loop.' },
        counter: { code: 'i', look: 'i', means: 'stays', note: 'Still there, with its last value.' },
        bare: { none: true, instead: 'Write a function. Only functions make rooms.' },
      },
    },
    globals: {
      code: prog`
till = 0

def sell(price):
    global till
    till += price`,
      rows: {
        make: { code: 'till = 0', look: 'name = value' },
        change: { code: 'global till', look: 'global' },
        fixed: { code: 'MAX = 9', look: 'capitals', means: 'a habit', note: 'Only a habit. Capitals ask people not to change it.' },
      },
    },
    shadowing: {
      code: prog`
x = 10

def show():
    x = 20`,
      rows: {
        inner: { code: 'x = 20', look: 'x = 20', means: 'changes', note: 'It hides in a function. In an if or a loop it changes the only x.' },
        same: { code: 'x = 1 … x = 2', look: 'x = twice', means: 'changes', note: 'The same x gets a new value.' },
        fresh: { code: 'def', look: 'def', note: 'Only a function makes a new x.' },
      },
    },
    lifetime: {
      code: prog`
def tick():
    fresh = 0
    fresh += 1
    tick.kept += 1

tick.kept = 0`,
      rows: {
        kept: { code: 'tick.kept = 0', look: 'tick.kept', note: 'A global works as well.' },
        who: { code: 'whole file', look: 'whole file' },
        freed: { code: 'reference count', look: 'reference count', note: 'Freed when no name refers to it.' },
      },
    },
    lookup: {
      code: prog`
n = 1

def show():
    print(n)
    n = 2`,
      rows: {
        last: { code: 'built-in names', look: 'built-in names' },
        early: { code: 'n', look: 'n', means: 'error', note: 'An error: n is local in the whole function.' },
        nobody: { code: 'NameError', look: 'NameError', note: 'Only when the line runs.' },
      },
    },
  },
  labs: {
    blocks: {
      code: prog`
total = 0
for i in range(1, 4):
    square = i * i
    total += square

for i in range(10, 12):       # the same i, used again
    total += i

print(total)
`,
      out: '35\n',
      ask: { options: ['35', '14', '21', '38'], miss: ['', 'That is after the first loop only.', 'That is what the second loop adds. total already held 14.', 'total never starts again, but nothing else is added either.'], why: 'The second loop simply gives i new values. total is never reset: 14 + 10 + 11 = 35.' },
    },
    globals: {
      code: prog`
till = 0


def sell(price):
    global till
    till += price


def refund(price):
    global till
    till -= price


sell(30)
sell(50)
refund(30)
print(till)
`,
      out: '50\n',
    },
    shadowing: {
      code: prog`
x = 1


def change():
    global x                  # the outer x
    x = 5
    print(x)


def own():
    x = 9                     # a new x
    print(x)


change()
own()
print(x)
`,
      out: '5\n9\n5\n',
      ask: { why: 'change says global, so the outer x becomes 5. own made its own x, which is gone.' },
    },
    lifetime: {
      code: prog`
def tick():
    fresh = 0
    fresh += 1
    tick.kept += 1
    print(fresh, tick.kept)


tick.kept = 0
tick()
tick()
tick()
`,
      out: '1 1\n1 2\n1 3\n',
    },
    lookup: {
      code: prog`
x = 1


def f():
    return x


def g():
    x = 2
    print(f(), x)


g()
`,
      out: '1 2\n',
    },
  },
  breaks: {
    blocks: {
      code: prog`
def show():
    for i in range(1, 4):
        square = i * i
        print(square)


show()
print("last:", square)
`,
      kind: 'runtime',
      line: [3, 8],
      shows: "1\n4\n9\nNameError: name \'square\' is not defined",
      match: "name 'square' is not defined",
      why: 'square belongs to the function show. When show ends, its room closes and square is gone.',
      fix: prog`
def show():
    for i in range(1, 4):
        square = i * i
        print(square)
    return square


last = show()
print("last:", last)
`,
      out: '1\n4\n9\nlast: 9\n',
    },
    globals: {
      code: prog`
i = 0


def row():
    global i
    line = ""
    i = 0
    while i < 3:
        line += "*"
        i += 1
    print(line)


while i < 3:
    row()
    i += 1
`,
      kind: 'wrong',
      line: 5,
      shows: '***\n',
      why: 'Both loops count with the same shared i, so row leaves it at 3 and the outer loop stops.',
      fix: prog`
i = 0


def row():
    line = ""
    i = 0
    while i < 3:
        line += "*"
        i += 1
    print(line)


while i < 3:
    row()
    i += 1
`,
      out: '***\n***\n***\n',
    },
    shadowing: {
      code: prog`
best = 0


def report(score):
    if score > 0:
        best = score
        print("new best", best)


report(9)
print("best", best)
`,
      kind: 'wrong',
      line: 5,
      shows: 'new best 9\nbest 0\n',
      why: 'The assignment makes a best that belongs to report. It gets the 9 and goes with the call.',
      fix: prog`
best = 0


def report(score):
    global best
    if score > best:
        best = score
        print("new best", best)


report(9)
print("best", best)
`,
      out: 'new best 9\nbest 9\n',
    },
    lifetime: {
      code: prog`
def next_ticket():
    last = 0
    last += 1
    return last


print(next_ticket())
print(next_ticket())
`,
      kind: 'wrong',
      line: 2,
      shows: '1\n1\n',
      why: 'last is a local, so every call starts it at 0 again.',
      fix: prog`
def next_ticket():
    next_ticket.last += 1
    return next_ticket.last


next_ticket.last = 0
print(next_ticket())
print(next_ticket())
`,
      out: '1\n2\n',
    },
    lookup: {
      code: prog`
price = 40


def show():
    print(price)
    price = 50


show()
`,
      kind: 'runtime',
      line: [5, 6],
      shows: "UnboundLocalError: cannot access local variable 'price' where it is not associated with a value",
      match: 'UnboundLocalError',
      why: 'The second line of show makes price local in the whole function. The first line then finds it empty.',
      fix: prog`
price = 40


def show():
    print(price)


show()
`,
      out: '40\n',
    },
  },
  arrange: {
    rows: {
      lines: [
        'total = 0',
        'for i in range(1, 3):',
        '    row = 0',
        '    for j in range(1, 4):',
        '        row += {{i * j|total|i}}',
        '    total += {{row|j|i}}',
        'print(total)',
      ],
      out: '18\n',
    },
    tickets: {
      lines: [
        'last = {{0|1}}',
        'def next_ticket():',
        '    global last',
        '    {{last += 1|last = 1}}',
        '    return last',
      ],
      after: prog`
for _ in range(3):
    print(next_ticket())
`,
      out: '1\n2\n3\n',
    },
  },
  makes: {
    add: {
      starter: prog`
total = 0


def add(n):
    # make the shared total grow by n
    total = n


for word in input().split():
    add(int(word))
print(total)
`,
      idiom: 'Most Python programs skip the global: `total = sum(numbers)`.',
    },
    best: {
      starter: prog`
best = 0


def look(n):
    best = 0
    if n > best:
        best = n


for word in input().split():
    look(int(word))
print(best)
`,
      idiom: '`max(numbers)` does the whole job.',
    },
    highest: {
      starter: prog`
def highest(n):
    # hand back the largest n of all calls so far
    return n


for word in input().split():
    print(highest(int(word)))
`,
      idiom: 'The next stop but two, Closures, does this without a global.',
    },
    marks: {
      starter: prog`
pupils = int(input())
total = 0
for _ in range(pupils):
    for word in input().split():
        mark = int(word)
        total += mark
    print(total)
`,
      idiom: '`print(sum(map(int, input().split())))` does a whole line at once.',
    },
    limit: {
      starter: prog`
limit = 50


def above(speed, allowed):
    return max(speed - allowed, 0)


def near_school(speed):
    # in this room the limit is 30
    print(above(speed, limit))


def on_the_road(speed):
    print(above(speed, limit))


speed, school = map(int, input().split())
if school == 1:
    near_school(speed)
else:
    on_the_road(speed)
print(limit)
`,
      idiom: 'Pylint warns about such a name: `redefined-outer-name`.',
    },
  },
  questions: {
    'sc-blk-after': { answer: 0, explain: 'A Python loop is no room. square stays, with the value from the last round.' },
    'sc-glob-python': { answer: 1, explain: 'Without `global count`, the assignment makes count local, and reading it fails.' },
    'sc-sh-out': { explain: 'f has an x of its own, which goes from 2 to 12 and is gone. The outer x is still 1.', code: prog`
x = 1

def f():
    x = 2
    x += 10

f()
print(x)` },
    'sc-sh-java': { answer: 2, explain: 'An if makes no room in Python. There is one x in the function, and it gets the new value.' },
    'sc-sh-rust': { prompt: 'You wanted a function to change the outer best. What must stand in the function?', options: ['`global best`, then `best = 9`', '`best = 9` alone', '`new best = 9`'], answer: 0, miss: ['', 'That makes a best of its own inside the function.', 'Python has no word new.'], explain: 'The global line says that no new best is wanted.' },
    'sc-look-start': { answer: 1, explain: 'The later assignment makes n local in the whole function. Reading it early raises UnboundLocalError.' },
    'sc-look-lexical': { code: prog`
x = 1

def f():
    return x

def g():
    x = 2
    return f()

print(g())` },
    'sc-blk-error': { answer: 1, explain: 'An if is no room in Python, so bonus could be used after it. But the line that makes it never ran: NameError.' },
    'sc-life-gc': { explain: 'Python counts who still uses the list. When nobody does, it is freed. You write nothing.' },
  },
}
export default pack
