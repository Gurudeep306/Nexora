import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-mem-stack': prog`
def square(n):                   # @squareIn
    s = n * n                    # @squareRun
    return s                     # @squareOut
def cube(n):                     # @cubeIn
    c = n * n * n                # @cubeRun
    return c                     # @cubeOut
x = square(a)                    # @start
y = cube(a)
print(x + y)                     # @done`,
    'pl-mem-heap': prog`
def squares(n):                  # @call
    xs = []                      # @alloc
    for i in range(n):
        xs.append(i * i)         # @fill
    return xs                    # @ret
s = squares(n)                   # @start
print(s[-1])                     # @use
s = None                         # @free`,
    'pl-mem-copy': prog`
a = [1, 2, 3]                    # @start
b = a                            # @copy
b[0] = x                         # @change
print(a[0], b[0])                # @read`,
    'pl-mem-free': prog`
def work(r):
    xs = [r, r]                  # @make
    # its last line is done      # @end
for r in range(1, rounds + 1):   # @start
    work(r)
# the program goes on            # @done`,
    'pl-mem-depth': prog`
def add_up(n):                   # @call,full
    if n == 0:
        return 0                 # @base
    return n + add_up(n - 1)     # @ret
print(add_up(n))                 # @start,done`,
  },
  syntax: {
    stack: [
      'def square(',
      ['n', 'a name in this call’s frame'],
      '):\n    ',
      ['s', 'another name in the same frame'],
      ' = n * n\n    ',
      ['return s', 'hands the value back; the frame ends'],
    ],
    heap: [
      ['xs', 'in the frame: only an arrow'],
      ' = ',
      ['[0]', 'the list, made on the heap'],
      ' * ',
      ['n', 'how many items'],
    ],
    objects: [
      'b = ',
      ['a', 'the arrow is copied: same list'],
      '\nc = ',
      ['a.copy()', 'a new list with the same numbers'],
    ],
    cleanup: [
      ['xs', 'the name that held the list'],
      ' = ',
      ['None', 'points nowhere now: one arrow fewer'],
    ],
    depth: [
      'def add_up(n):\n    if n == 0:\n        ',
      ['return 0', 'the stop: no further call'],
      '\n    return ',
      ['n +', 'still to do, so this frame waits'],
      ' ',
      ['add_up(n - 1)', 'one more frame'],
    ],
  },
  bridge: {
    stack: {
      code: prog`
total = 0
print(total)`,
      rows: {
        make: { none: true, instead: 'A name appears when you give it a value.' },
        read: { code: 'print(total)', look: 'read', means: 'error', note: 'NameError, or UnboundLocalError in a function.' },
      },
    },
    heap: {
      code: prog`
n = 3
xs = [0] * n
xs[0] = 5
print(xs[0])`,
      rows: {
        make: { code: '[0] * n', look: '[0] * n' },
        fresh: { code: '0', look: 'zeros', note: 'Whatever you put in the brackets.' },
        back: { code: 'nothing to write', look: 'nothing' },
      },
    },
    objects: {
      code: prog`
a = [1, 2, 3]
b = a
c = a.copy()
b[0] = 9`,
      rows: {
        assign: { code: 'b = a', look: 'b = a', means: 'shares', note: 'Two names, one list.' },
        copy: { code: 'a.copy()', look: 'copy()' },
        same: { code: 'a is b', look: 'is', note: '== compares the numbers instead.' },
      },
    },
    cleanup: {
      code: prog`
def work():
    xs = [1, 2, 3]
    print(xs[0])


work()`,
      rows: {
        who: { code: 'Python itself', look: 'the language', means: 'count' },
        when: { code: 'when no arrow is left', look: 'no arrow' },
        early: { code: 'xs = None', look: 'name = nothing' },
      },
    },
    depth: {
      code: prog`
def add_up(n):
    if n == 0:
        return 0
    return n + add_up(n - 1)`,
      rows: {
        says: { code: 'RecursionError', look: 'RecursionError' },
        room: { code: '1000 calls', look: '1000 calls', note: 'A counter, not the real end of the stack.' },
        catch: { code: 'except RecursionError:', look: 'except' },
      },
    },
  },
  labs: {
    stack: {
      code: prog`
def half(n):
    print("half in")
    r = n // 2
    print("half out")
    return r


def quarter(n):
    print("quarter in")
    r = half(half(n))
    print("quarter out")
    return r


print(quarter(12))
`,
      out: 'quarter in\nhalf in\nhalf out\nhalf in\nhalf out\nquarter out\n3\n',
    },
    heap: {
      code: prog`
def squares(n):
    xs = []
    for i in range(n):
        xs.append(i * i)
    return xs


s = squares(4)
t = squares(3)
s[0] = 100
print(*s)
print(*t)
`,
      out: '100 1 4 9\n0 1 4\n',
    },
    objects: {
      code: prog`
a = [1, 2, 3]
b = a
c = a.copy()
b[0] = 9
c[1] = 7
print(*a)
print(*b)
print(*c)
`,
      out: '9 2 3\n9 2 3\n1 7 3\n',
    },
    cleanup: {
      code: prog`
kept = []
for turn in range(1, 5):
    block = [turn] * 1000
    if turn % 2 == 0:
        kept.append(block)   # another arrow: this one stays
block = None
print(len(kept))
`,
      out: '2\n',
    },
    depth: {
      code: prog`
def steps(n):
    if n == 1:
        return 1
    return 1 + steps(n // 2)


print(steps(1_000_000))
`,
      out: '20\n',
    },
  },
  breaks: {
    stack: {
      code: prog`
def add_up(numbers):
    for n in numbers:
        total += n
    return total


print(add_up([1, 2, 3]))
`,
      kind: 'runtime',
      line: [3, 2],
      shows: "UnboundLocalError: cannot access local variable 'total' where it is not associated with a value",
      match: 'UnboundLocalError',
      why: 'total += n reads total first, but this frame has no value for it yet.',
      fix: prog`
def add_up(numbers):
    total = 0
    for n in numbers:
        total += n
    return total


print(add_up([1, 2, 3]))
`,
      out: '6\n',
    },
    heap: {
      code: prog`
xs = None
xs[0] = 5
print(xs[0])
`,
      kind: 'runtime',
      line: [1, 2],
      shows: "TypeError: 'NoneType' object does not support item assignment",
      match: "'NoneType' object does not support item assignment",
      why: 'No list was ever made. None is not a place to put a number.',
      fix: prog`
xs = [0] * 3
xs[0] = 5
print(xs[0])
`,
      out: '5\n',
    },
    objects: {
      code: prog`
grid = [[0, 0]] * 2
grid[0][0] = 1
for row in grid:
    print(*row)
`,
      kind: 'wrong',
      line: 1,
      shows: '1 0\n1 0\n',
      why: '* 2 copies the arrow, not the row. Both rows are one list, so both show the 1.',
      fix: prog`
grid = [[0, 0] for _ in range(2)]
grid[0][0] = 1
for row in grid:
    print(*row)
`,
      out: '1 0\n0 0\n',
    },
    cleanup: {
      code: prog`
history = []


def handle(request):
    page = [request] * 1000    # we only need the newest
    history.append(page)


for request in range(500):
    handle(request)
print("pages held:", len(history))
`,
      kind: 'wrong',
      line: 6,
      shows: 'pages held: 500\n',
      why: 'history still leads to every page, so none can be freed. With enough requests the memory runs out.',
      fix: prog`
history = []


def handle(request):
    page = [request] * 1000
    history[:] = [page]      # the older page has no arrow any more


for request in range(500):
    handle(request)
print("pages held:", len(history))
`,
      out: 'pages held: 1\n',
    },
    depth: {
      code: prog`
def countdown(n):
    if n == 0:
        return "go"
    return str(n) + " " + countdown(n - 2)


print(countdown(5))
`,
      kind: 'runtime',
      line: [2, 4],
      shows: 'RecursionError: maximum recursion depth exceeded',
      match: 'RecursionError: maximum recursion depth exceeded',
      why: '5, 3, 1, −1, −3: the test for 0 is jumped over, so the calls never stop.',
      fix: prog`
def countdown(n):
    if n <= 0:
        return "go"
    return str(n) + " " + countdown(n - 2)


print(countdown(5))
`,
      out: '5 3 1 go\n',
    },
  },
  arrange: {
    own: {
      lines: [
        'a = [1, 2, 3]',
        'b = {{a[:]|a}}',
        'b[0] = 9',
        'print(*a)',
        'print(*b)',
      ],
      free: [[2, 3]],
      out: '1 2 3\n9 2 3\n',
    },
    doubles: {
      lines: [
        'def doubles(n):',
        '    xs = []',
        '    for i in range(1, {{n + 1|n}}):',
        '        xs.append({{i * 2|i|xs}})',
        '    return {{xs|n|i}}',
      ],
      after: prog`


print(*doubles(3))
`,
      out: '2 4 6\n',
    },
  },
  makes: {
    digits: {
      idiom: '`total += n % 10`, or in one line `sum(int(d) for d in str(n))`.',
      starter: prog`
def digit_sum(n):
    # add the digits of n
    return n


input()
for word in input().split():
    print(digit_sum(int(word)))
`,
    },
    remember: {
      idiom: '`collections.deque(maxlen=3)` lets the oldest go by itself.',
      starter: prog`
held = []


def remember(number):
    page = [number] * 1000
    held.append(page)
    # more than three? let the oldest go


input()
for word in input().split():
    remember(int(word))
print(*[page[0] for page in held])
`,
    },
    countdown: {
      idiom: '`list(range(n, 0, -1))` builds the same list.',
      starter: prog`
def countdown(n):
    xs = [0] * n
    # fill xs with n, n - 1, ..., 1
    return xs


n = int(input())
print(*countdown(n))
`,
    },
    raised: {
      idiom: '`[m + 10 for m in marks]` is a new list in one line.',
      starter: prog`
def raised(marks):
    # this changes the old list; make a new one instead
    for i in range(len(marks)):
        marks[i] += 10
    return marks


input()
marks = [int(word) for word in input().split()]
new = raised(marks)
print(*marks)
print(*new)
`,
    },
    fits: {
      idiom: '`//` divides and drops the rest, and that is just what you need here.',
      starter: prog`
stack, frame, calls = [int(word) for word in input().split()]
fit = 0  # how many frames fit?
print(fit)
print("fits")  # or too deep?
`,
    },
  },
  questions: {
    'mem-cln-match': { answer: 0, miss: ['', 'The count reaches 0 at once. The collector is only for rings of blocks.', 'Then a server that runs for months would fill the memory.', 'There is no such call here.'], explain: 'The last arrow went, so the count is 0, and CPython frees the block at that moment.' },
    'mem-heap-who': { answer: 3, miss: ['You can only let go of a block. There is no call that frees it.', 'No single name owns a block here. Several may lead to it.', 'There is one, but only for blocks that lead to each other in a ring.', ''], explain: 'CPython counts the arrows to each block. When the last one goes, the block goes too.' },
    'mem-stk-local': { code: prog`
def tick():
    n = 10
    n += 1
    return n

print(tick(), tick(), tick())` },
    'mem-obj-out': { code: prog`
a = [1, 2, 3]
b = a
b[0] = 8
print(a[0])` },
  },
}
export default pack
