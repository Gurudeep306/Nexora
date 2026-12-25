import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-fn-value': prog`
def add_step(n):
    return n + {=step}

def twice(f, x):                 # @call
    once = f(x)                  # @run1
    return f(once)               # @run2

y = twice(add_step, x)           # @start
print(y)                         # @done`,
    'pl-fn-lambda': prog`
def count_if(xs, test):
    count = 0
    for x in xs:
        if test(x): count += 1   # @test
    return count

odd = count_if(xs,               # @start
    lambda k: k % 2 != 0)
print(odd)                       # @done`,
    'pl-fn-closure': prog`
def make_counter(count):         # @make
    def next_value():
        nonlocal count
        count += 1
        return count
    return next_value            # @back

a = make_counter({=start})
print(a())                       # @call1
print(a())                       # @call2
b = make_counter({=start})       # @second
print(b())                       # @call3,done`,
    'pl-fn-binding': prog`
n = {=n}                         # @start
def show():                      # @make
    return n                     # @call

n = {=m}                         # @change
print(show())                    # @done`,
    'pl-fn-pipeline': prog`
even = [x for x in xs if x%2 == 0] # @start,filter
squares = [x * x for x in even]  # @map
total = sum(squares)             # @reduce
print(total)                     # @done`,
  },
  syntax: {
    values: [
      'def twice(',
      ['f', 'any function can come in here'],
      ', x):\n    return ',
      ['f(f(x))', 'brackets: now it is called'],
      '\n\ntwice(',
      ['add_three', 'no brackets: the function itself'],
      ', 4)',
    ],
    lambdas: [
      ['lambda', 'a function without a name'],
      ' ',
      ['k', 'what it gets'],
      ': ',
      ['k % 2 != 0', 'what it hands back'],
    ],
    capture: [
      'def make_counter():\n    ',
      ['count = 0', 'belongs to make_counter'],
      '\n    def next_value():\n        ',
      ['nonlocal count', 'use the one outside, make no new one'],
      '\n        count += 1\n        return count\n    return ',
      ['next_value', 'the function goes out, count with it'],
    ],
    binding: [
      'a = lambda: ',
      ['n', 'looked up when a is called'],
      '\nb = lambda ',
      ['n=n', 'keeps the value of right now'],
      ': n',
    ],
    higher: [
      'total = ',
      ['sum', 'many become one'],
      '(',
      ['x * x', 'what each one becomes'],
      ' for x in xs ',
      ['if x % 2 == 0', 'who may pass'],
      ')',
    ],
  },
  bridge: {
    values: {
      code: prog`
def twice(f, x):
    return f(f(x))

twice(add_three, 4)`,
      rows: {
        type: { none: true, instead: 'No type is written.' },
        hand: { code: 'twice(add_three, 4)', look: 'add_three' },
        run: { code: 'f(x)', look: 'f(x)' },
      },
    },
    lambdas: {
      code: prog`
count_if(xs, lambda k: k % 2 != 0)`,
      rows: {
        short: { code: 'lambda k: k % 2 != 0', look: 'lambda k: …' },
        long: { none: true, instead: 'One expression is all. For more, write a def.' },
      },
    },
    capture: {
      code: prog`
def make_counter():
    count = 0
    def next_value():
        nonlocal count
        count += 1
        return count
    return next_value`,
      rows: {
        carry: { code: 'return count', look: 'by name', note: 'Any variable around it.' },
        change: { code: 'nonlocal count', look: 'nonlocal' },
      },
    },
    binding: {
      code: prog`
show = lambda: n
n = 20
print(show())`,
      rows: {
        what: { code: 'lambda: n', look: 'lambda: n', means: 'shares', note: 'The number of the moment it is called.' },
        other: { code: 'lambda n=n: n', look: 'n=n', note: 'Keeps the value of right now.' },
      },
    },
    higher: {
      code: prog`
total = sum(
    x * x
    for x in xs
    if x % 2 == 0
)`,
      rows: {
        keep: { code: '… for x in xs if x % 2 == 0', look: 'if', note: 'filter exists too.' },
        turn: { code: 'x * x for x in xs', look: '… for', note: 'map exists too.' },
        fold: { code: 'sum(…)', look: 'sum', note: 'Others: functools.reduce.' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
def doubled(n):
    return n * 2


def squared(n):
    return n * n


for f in [doubled, squared]:
    print(f(5))
`,
      out: '10\n25\n',
    },
    lambdas: {
      code: prog`
words = ["pear", "fig", "banana"]
words.sort(key=lambda word: len(word))
print(*words)
`,
      out: 'fig pear banana\n',
    },
    capture: {
      code: prog`
def make_counter():
    count = 0

    def next_value():
        nonlocal count
        count += 1
        return count

    return next_value


a = make_counter()
b = make_counter()
print(a())
print(a())
print(b())
`,
      out: '1\n2\n1\n',
    },
    binding: {
      code: prog`
shows = []
for k in range(3):
    shows.append(lambda k=k: k)
for show in shows:
    print(show())
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
xs = [1, 2, 3, 4]
print(sum(x * x for x in xs if x % 2 == 0))
`,
      out: '20\n',
    },
  },
  breaks: {
    values: {
      code: prog`
def add_three(n):
    return n + 3


def twice(f, x):
    return f(f(x))


print(twice(add_three(4), 4))
`,
      kind: 'runtime',
      line: 9,
      shows: 'TypeError: \'int\' object is not callable',
      match: '\'int\' object is not callable',
      why: 'The brackets call the function on the spot. What goes over is the number 7, and a number cannot be called.',
      fix: prog`
def add_three(n):
    return n + 3


def twice(f, x):
    return f(f(x))


print(twice(add_three, 4))
`,
      out: '10\n',
    },
    lambdas: {
      code: prog`
numbers = [4]
print(*map(lambda k: return k * 2, numbers))
`,
      kind: 'compile',
      line: 2,
      shows: 'SyntaxError: invalid syntax',
      match: 'invalid syntax',
      why: 'A lambda is one expression, and its value goes back by itself. return is not allowed in it.',
      fix: prog`
numbers = [4]
print(*map(lambda k: k * 2, numbers))
`,
      out: '8\n',
    },
    capture: {
      code: prog`
def make_counter():
    count = 0

    def next_value():
        count += 1
        return count

    return next_value


a = make_counter()
print(a())
print(a())
`,
      kind: 'runtime',
      line: 5,
      shows: 'UnboundLocalError: cannot access local variable \'count\' where it is not associated with a value',
      match: 'cannot access local variable \'count\'',
      why: 'count += 1 makes count a variable of next_value. nonlocal says: the one outside.',
      fix: prog`
def make_counter():
    count = 0

    def next_value():
        nonlocal count
        count += 1
        return count

    return next_value


a = make_counter()
print(a())
print(a())
`,
      out: '1\n2\n',
    },
    binding: {
      code: prog`
shows = []
for k in range(3):
    shows.append(lambda: k)
for show in shows:
    print(show())
`,
      kind: 'wrong',
      line: 3,
      shows: '2\n2\n2\n',
      why: 'All three share one k, and after the loop it is 2. k=k keeps the value of this round.',
      fix: prog`
shows = []
for k in range(3):
    shows.append(lambda k=k: k)
for show in shows:
    print(show())
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
from functools import reduce

words = ["ab", "cd"]
print(reduce(lambda n, word: n + len(word), words))
`,
      kind: 'runtime',
      line: 4,
      shows: 'TypeError: can only concatenate str (not "int") to str',
      match: 'can only concatenate str',
      why: 'Without a start value reduce starts with the first item, "ab", and tries "ab" + 2. Start from 0.',
      fix: prog`
from functools import reduce

words = ["ab", "cd"]
print(reduce(lambda n, word: n + len(word), words, 0))
`,
      out: '4\n',
    },
  },
  arrange: {
    adder: {
      lines: [
        'def make_adder(n):',
        '    return lambda x: {{x + n|n|x}}',
        'add5 = make_adder(5)',
        'print(add5(10))',
      ],
      out: '15\n',
    },
    pipe: {
      lines: ['xs = [1, 2, 3, 4]', 'odd = [x for x in xs if {{x % 2 != 0|x % 2 == 0|x > 2}}]', 'for x in odd:', '    print(x * 10)'],
      out: '10\n30\n',
    },
  },
  makes: {
    times: {
      starter: prog`
def add_three(n):
    return n + 3


def apply_times(f, n, x):
    if n > 0:
        x = f(x)
    return x


n, x = map(int, input().split())
print(apply_times(add_three, n, x))
`,
      idiom: '`for _ in range(n)`: the underscore says that nobody uses the number.',
    },
    big: {
      starter: prog`
def count_if(xs, test):
    count = 0
    for x in xs:
        if test(x):
            count += 1
    return count


xs = [int(word) for word in input().split()]
print(count_if(xs, lambda k: k > 0))
`,
      idiom: 'Most would write `sum(k > 10 for k in xs)`: True counts as 1.',
    },
    running: {
      starter: prog`
def make_total():
    total = 0

    def add(x):
        return total + x

    return add


add = make_total()
for word in input().split():
    print(add(int(word)))
`,
      idiom: 'The library has it ready: `itertools.accumulate(xs)`.',
    },
    table: {
      starter: prog`
x = int(input())
all_times = []
for k in range(1, 4):
    all_times.append(lambda n: n * k)
for times in all_times:
    print(times(x))
`,
      idiom: '`functools.partial(operator.mul, k)` does it without the default trick.',
    },
    evens: {
      starter: prog`
xs = [int(word) for word in input().split()]
squares = [x * x for x in xs]
print(sum(squares))
`,
      idiom: 'In one line: `sum(x * x for x in xs if x % 2 == 0)`.',
    },
  },
  questions: {
    'cl-val-out': { code: prog`
def doubled(n):
    return n * 2

def apply(f, x):
    return f(x) + 1

print(apply(doubled, 6))` },
    'cl-cap-out': { code: prog`
def make_adder(n):
    return lambda x: x + n

a = make_adder(7)
b = make_adder(1)
print(a(10) + b(10))` },
    'cl-lam-js': { answer: 0, explain: 'What stands behind the colon is handed back by itself.' },
    'cl-bind-js': { answer: 1 },
    'cl-hof-lazy': { answer: 0, explain: 'map only works when somebody asks for the items: list(…), sum(…) or a for loop.' },
    'cl-lam-fill': { code: prog`
count_if(xs, lambda k: k > 4)` },
    'cl-cap-nonlocal': { code: prog`
def make_counter():
    def next_value():
        count = 0
        count += 1
        return count
    return next_value` },
    'cl-bind-py': { accept: ['3 3'], explain: 'All four share one k. When they are called, the loop is over and k is 3.', code: prog`
fs = [
    lambda: k
    for k in range(4)
]
print(fs[0](), fs[3]())` },
    'cl-bind-cpp': { code: prog`
n = 10
a = lambda: n
n = 20
b = lambda: n
print(a(), b())` },
  },
}
export default pack
