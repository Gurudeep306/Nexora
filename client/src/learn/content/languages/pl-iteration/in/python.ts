import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Iterators, zip, comprehensions and generators in Python. Outputs and messages are recorded from real runs. */

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-it-next': prog`
it = iter(xs)            # @start
try:
    while True:
        x = next(it)     # @next
        print(x)
except StopIteration:    # @done
    pass
# for x in xs: does the same
`,
    'pl-it-zip': prog`
pairs = []                      # @start
for name, mark in zip(a, b):
    pairs.append((name, mark))  # @pair
print(len(pairs))               # @stop
`,
    'pl-it-ride': prog`
total = sum(        # @start,reduce
    x * x           # @map
    for x in xs
    if x % 2 == 1   # @filter,skip
)
print(total)        # @after
`,
    'pl-it-lazy': prog`
nums = range(1, 8)      # @start
odd = (n for n in nums
       if n % 2 == 1)   # @filter,skip
sq = (n * n for n in odd)  # @map
for s in sq:            # @none
    if s > limit:       # @look
        print(s)        # @find
        break
`,
    'pl-it-gen': prog`
def fib():
    a, b = 0, 1
    while True:
        yield a          # @yield
        a, b = b, a + b  # @resume

it = fib()               # @start
for _ in range(k):
    print(next(it))
# nobody asks again        @stop
`,
  },
  syntax: {
    next: [
      'it = ',
      ['iter(xs)', 'something that remembers where it is'],
      '\nwhile True:\n    try:\n        x = ',
      ['next(it)', 'hand out one item and move on'],
      '\n    except ',
      ['StopIteration', 'nothing left: this is how it says so'],
      ':\n        break\n    print(x)\n\n',
      ['for x in xs:', 'does all of the above for you'],
      '\n    print(x)',
    ],
    pairs: [
      'for ',
      ['i, name', 'the position and the item'],
      ' in ',
      ['enumerate(names, start=1)', 'count along, here from 1'],
      ':\n    print(i, name)\n\nfor name, mark in ',
      ['zip(names, marks)', 'one of each, until the shorter list ends'],
      ':\n    print(name, mark)',
    ],
    chain: [
      'kept = [',
      ['x * x', 'map: what goes into the new list'],
      ' ',
      ['for x in xs', 'one after the other'],
      ' ',
      ['if x % 2 == 1', 'filter: only these'],
      ']\ntotal = ',
      ['sum(kept)', 'reduce: many become one'],
    ],
    lazy: [
      'from itertools import ',
      ['count', '1, 2, 3, … without an end'],
      '\n\nsquares = ',
      ['(', 'round brackets: nothing runs yet'],
      'n * n for n in count(1) if n % 2 == 1)\nanswer = ',
      ['next(', 'now it runs, up to the first one'],
      's for s in squares ',
      ['if s > 50', 'the one we want'],
      ')',
    ],
    gen: [
      'def fib():\n    a, b = 0, 1\n    ',
      ['while True:', 'no end needed: it stops at each yield'],
      '\n        ',
      ['yield a', 'hand out a, and pause here'],
      '\n        a, b = b, a + b\n\nit = ',
      ['fib()', 'runs nothing yet: a paused function'],
      '\nprint(',
      ['next(it)', 'wake it up until the next yield'],
      ')',
    ],
  },
  bridge: {
    next: {
      code: 'it = iter(xs)\nx = next(it)\nprint(x)',
      rows: {
        get: { code: 'it = iter(xs)', look: 'iter()' },
        next: { code: 'next(it)', look: 'next(it)' },
        none: { code: 'except StopIteration:', look: 'StopIteration', means: 'error' },
        each: { code: 'for x in xs:', look: 'for x in xs' },
      },
    },
    pairs: {
      code: 'for name, mark in zip(names, marks):\n    print(name, mark)',
      rows: {
        index: { code: 'for i, x in enumerate(xs):', look: 'enumerate' },
        zip: { code: 'zip(a, b)', look: 'zip', means: 'shorter' },
        sort: { code: 'sorted(xs, reverse=True)', look: 'sorted', means: 'new', note: 'A new list. `xs.sort()` changes the old one.' },
        back: { code: 'for x in reversed(xs):', look: 'reversed' },
      },
    },
    chain: {
      code: 'total = sum(x * x for x in xs if x % 2 == 1)\nprint(total)',
      rows: {
        keep: { code: 'if x % 2 == 1', look: 'if inside', note: 'Written at the end, but it runs first.' },
        change: { code: 'x * x for x in xs', look: 'for inside' },
        fold: { code: 'sum(…)', look: 'sum' },
        collect: { code: '[… for x in xs]', look: '[for]' },
      },
    },
    lazy: {
      code: 'for n in islice(count(1), 3):\n    print(n)',
      rows: {
        endless: { code: 'count(1)', look: 'count' },
        usual: { code: '[n * n for n in xs]', look: '[for]', means: 'eager', note: 'With round brackets it is lazy.' },
        first: { code: 'next(n for n in xs if n > 5)', look: 'next(for)', note: 'If none fits: StopIteration.' },
        take: { code: 'islice(it, 3)', look: 'islice' },
      },
    },
    gen: {
      code: 'def fib():\n    a, b = 0, 1\n    while True:\n        yield a\n        a, b = b, a + b',
      rows: {
        write: { code: 'def fib():', look: 'def' },
        hand: { code: 'yield a', look: 'yield' },
        keep: { code: 'a, b = 0, 1', look: 'local', means: 'paused' },
        end: { code: 'return', look: 'return', note: 'Or simply reach the end of the function.' },
      },
    },
  },
  labs: {
    'by-hand': {
      code: prog`
xs = [10, 20, 30]
it = iter(xs)
asked = 0
while True:
    asked += 1
    try:
        x = next(it)
    except StopIteration:
        break
    print(x)
print("asked", asked)
`,
      out: '10\n20\n30\nasked 4\n',
    },
    ranked: {
      code: prog`
names = ["ravi", "asha", "meena"]
marks = [78, 91, 85]
rows = sorted(zip(names, marks), key=lambda row: row[1], reverse=True)
for place, (name, mark) in enumerate(rows, start=1):
    print(f"{place}. {name} {mark}")
`,
      out: '1. asha 91\n2. meena 85\n3. ravi 78\n',
    },
    'odd-squares': {
      code: prog`
xs = [1, 2, 3, 4, 5]
squares = [x * x for x in xs if x % 2 == 1]
for s in squares:
    print(s)
print("total", sum(squares))
`,
      out: '1\n9\n25\ntotal 35\n',
    },
    'first-over': {
      code: prog`
looked = 0

def numbers():
    global looked
    n = 1
    while True:
        looked += 1
        yield n    # hands out n and waits: see the next page
        n += 1

squares = (n * n for n in numbers() if n % 2 == 1)
print(next(s for s in squares if s > 50))
print("looked at", looked)
`,
      out: '81\nlooked at 9\n',
    },
    fib: {
      code: prog`
from itertools import islice

def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

print(*islice(fib(), 10))
print("above 1000:", next(x for x in fib() if x > 1000))
`,
      out: '0 1 1 2 3 5 8 13 21 34\nabove 1000: 1597\n',
    },
  },
  breaks: {
    'while-walking': {
      code: prog`
xs = [1, 2, 4, 5]
for x in xs:
    if x % 2 == 0:
        xs.remove(x)
print(*xs)
`,
      line: [4, 2],
      kind: 'wrong',
      shows: '1 4 5\n',
      why: 'When 2 leaves, 4 moves into its place. The loop goes on to the next place, so it never sees the 4.',
      fix: prog`
xs = [1, 2, 4, 5]
xs = [x for x in xs if x % 2 == 1]
print(*xs)
`,
      out: '1 5\n',
    },
    'lost-pair': {
      code: prog`
names = ["ravi", "asha"]
marks = [78, 91]
marks.sort(reverse=True)
print(names[0], marks[0])
`,
      line: 3,
      kind: 'wrong',
      shows: 'ravi 91\n',
      why: 'Only the marks moved. The names stayed, so ravi now stands beside a mark that belongs to asha.',
      fix: prog`
names = ["ravi", "asha"]
marks = [78, 91]
rows = sorted(zip(names, marks), key=lambda row: row[1], reverse=True)
print(*rows[0])
`,
      out: 'asha 91\n',
    },
    'wrong-order': {
      code: prog`
xs = [1, 2, 3, 4, 5]
doubled = [x * 2 for x in xs]
odd = [x for x in doubled if x % 2 == 1]
print(sum(odd))
`,
      line: [3, 2],
      kind: 'wrong',
      shows: '0\n',
      why: 'After doubling, every number is even. The filter asks its question too late.',
      fix: prog`
xs = [1, 2, 3, 4, 5]
odd = [x for x in xs if x % 2 == 1]
doubled = [x * 2 for x in odd]
print(sum(doubled))
`,
      out: '18\n',
    },
    'never-runs': {
      code: prog`
xs = [1, 2, 3]
map(print, xs)
print("done")
`,
      line: 2,
      kind: 'wrong',
      shows: 'done\n',
      why: '`map` is lazy: it only makes something that could print. Nobody asks it for a value, so it never does.',
      fix: prog`
xs = [1, 2, 3]
for x in xs:
    print(x)
print("done")
`,
      out: '1\n2\n3\ndone\n',
    },
    'ask-twice': {
      code: prog`
def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

print(next(fib()))
print(next(fib()))
`,
      line: [8, 7],
      kind: 'wrong',
      shows: '0\n0\n',
      why: 'Each `fib()` starts a new sequence at the beginning. Start one, keep it in a variable, and ask that one twice.',
      fix: prog`
def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

it = fib()
print(next(it))
print(next(it))
`,
      out: '0\n1\n',
    },
  },
  arrange: {
    'skip-first': {
      before: 'xs = [99, 5, 8]',
      lines: ['it = iter(xs)', 'next(it)', 'for x in {{it|xs}}:', '    print(x)'],
      out: '5\n8\n',
    },
    bill: {
      before: 'prices = [2, 5]\namounts = [3, 4]',
      lines: ['total = 0', 'for p, a in {{zip(prices, amounts)|prices, amounts}}:', '    total += p * a', 'print(total)'],
      out: '26\n',
    },
    letters: {
      before: 'words = ["go", "rust", "c", "java"]\ntotal = sum(',
      lines: ['    {{len(w)|w}}', '    for w in words', '    if len(w) {{> 2|< 2}}'],
      after: ')\nprint(total)',
      out: '8\n',
    },
    sevens: {
      before: 'from itertools import count, islice\n',
      lines: ['nums = count(1)', 'sevens = (n for n in nums if n % 7 == 0)', 'for n in islice({{sevens|nums}}, 3):', '    print(n)'],
      out: '7\n14\n21\n',
    },
    down: {
      lines: ['def down(n):', '    while n > 0:', '        {{yield|return}} n', '        n -= 1'],
      after: '\nfor x in down(3):\n    print(x)',
      out: '3\n2\n1\n',
    },
  },
  makes: {
    groups: { idiom: 'A `for` loop and `next` can share one iterator. Handy, but say so in a comment.', starter: 'xs = [int(w) for w in input().split()]\nit = iter(xs)\n\n# your code here: next(it) is the next number\nprint(xs)\n' },
    winners: { idiom: '`enumerate(rows, start=1)` counts for people. `reverse=True` still keeps equal rows in order.', starter: 'n = int(input())\nnames = input().split()\nmarks = [int(w) for w in input().split()]\n\n# your code here\nprint(names)\n' },
    sale: { idiom: 'A list is right here, because it is walked twice. A generator would be empty after once.', starter: 'prices = [int(w) for w in input().split()]\n\n# your code here\nprint(prices)\n' },
    mirror: { idiom: '`itertools.count` and `islice` are the usual pair: endless, then just enough.', starter: 'n, k = map(int, input().split())\n\n# your code here: str(x)[::-1] turns a number round\nprint(n)\n' },
    turns: { idiom: '`zip_longest` goes on until the longer one is over. Plain `zip` stops with the shorter.', starter: 'a, b = map(int, input().split())\n\n# Start one sequence at a and one at b.\ndef steps(x):\n    yield x\n\n# your code here\nprint(next(steps(a)))\n' },
  },
  questions: {
    'it-pro-used': { code: 'it = iter([1, 2, 3])\nprint(sum(it), sum(it))', explain: 'The first sum uses the iterator up. The second finds it at the end, and adds nothing.' },
    'it-com-read': { code: 'xs = [x * 10\n      for x in range(5)\n      if x % 2 == 1]\nprint(xs)', explain: 'range(5) is 0 to 4. 1 and 3 are odd, and ten times that is [10, 30].' },
    'it-pip-first': { code: 'line = (x * x\n        for x in [1, 2, 3, 4]\n        if x % 2 == 1)\nprint(next(line))', explain: 'A generator is lazy. With [ ] in place of ( ), it would do all four first.' },
    'it-pip-asks': { code: 'line = (print(x)\n        for x in [1, 2, 3])', explain: 'A generator runs only when someone asks for its values. `list(line)` would print 1, 2 and 3.' },
    'it-gen-call': { code: 'def g():\n    print("hi")\n    yield 1\n\nx = g()', explain: 'Calling a generator function runs none of its body. `next(x)` would print hi.' },
    'it-gen-take': { code: 'from itertools import *\n\nprint(*islice(count(1), 3))' },
  },
}
export default pack
