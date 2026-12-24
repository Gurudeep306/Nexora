import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Generators. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-gen-pause': prog`
def down(n):
    while n > 0:     # @first
        yield n      # @yield
        n -= 1       # @wake

g = down({=n})       # @make
while True:
    x = next(g)      # @first,wake
    print(x)         # @yield
# StopIteration ends it   @end
`,
    'pl-py-gen-once': prog`
a = [{=a}]
g = (x * x for x in a) # @make

print(sum(g))        # @one,sum
print(sum(g))        # @again
# a list can do it twice   @after
`,
    'pl-py-gen-pipe': prog`
a = [{=a}]
good = (x for x in a if x > 0) # @drop
tens = (x * 10 for x in good) # @build,pass
first = islice(tens, {=k})

print(*first)        # @after
`,
    'pl-py-gen-from': prog`
def walk(t):             # @start
    if t:
        yield from walk(t.left) # @left
        yield t.value    # @self
        yield from walk(t.right)

# root holds {=a}
print(*walk(root))       # @after
`,
  },
  syntax: {
    yield: [
      'def down(n):\n    while n > 0:\n        ',
      ['yield n', 'hand out n and sleep'],
      '\n        n -= 1\n\n',
      ['g = down(3)', 'makes a generator; nothing runs'],
      '\n',
      ['next(g)', 'wake it up, for one value'],
      '\n',
      ['for x in down(3):', 'wakes it until it ends'],
      ' ...',
    ],
    expr: [
      ['(x * x for x in a)', 'a generator: one value at a time'],
      '\n',
      ['[x * x for x in a]', 'a list: all at once'],
      '\n',
      ['sum(x * x for x in a)', 'as the only argument, without its own brackets'],
      '\n',
      ['next(g, None)', 'None instead of an error at the end'],
    ],
    chain: [
      ['lines', 'a file gives line after line'],
      ' = open("log.txt")\nrows = ',
      ['(x.split() for x in lines)', 'pulls from lines'],
      '\nfull = ',
      ['(r for r in rows if r)', 'pulls from rows'],
      '\n',
      ['for r in full:', 'here the work begins'],
      ' ...',
    ],
    from: [
      'def walk(node):\n    if node:\n        ',
      ['yield from walk(node.left)', 'everything the other one gives'],
      '\n        ',
      ['yield node.value', 'one value of its own'],
      '\n        yield from walk(node.right)',
    ],
  },
  bridge: {},
  labs: {
    when: {
      code: prog`
def numbers():
    print("start")
    yield 1

g = numbers()
print("made")
print(next(g))
`,
      out: 'made\nstart\n1\n',
    },
    'in-eats': {
      code: prog`
g = (x for x in range(5))
print(2 in g, list(g))
`,
      out: 'True [3, 4]\n',
    },
    order: {
      code: prog`
def source():
    for i in (1, 2):
        print(f"in{i}", end=" ")
        yield i

for x in (v for v in source()):
    print(f"out{x}", end=" ")
`,
      out: 'in1 out1 in2 out2 ',
    },
    'two-parts': {
      code: prog`
def letters():
    yield from "ab"
    yield "cd"

print(list(letters()))
`,
      out: "['a', 'b', 'cd']\n",
    },
  },
  breaks: {
    fresh: {
      code: prog`
def numbers():
    n = 1
    while True:
        yield n
        n += 1

print(next(numbers()),
      next(numbers()))
`,
      line: [7, 8],
      kind: 'wrong',
      shows: '1 1\n',
      why: 'Each numbers() makes a new generator that begins at 1. Keep one in a variable and ask it twice.',
      fix: prog`
def numbers():
    n = 1
    while True:
        yield n
        n += 1

g = numbers()
print(next(g), next(g))
`,
      out: '1 2\n',
    },
    'two-uses': {
      code: prog`
squares = (x * x
           for x in [1, 2, 3])
print(sum(squares))
print(max(squares))
`,
      line: [4, 1],
      kind: 'runtime',
      shows: '14\nTraceback (most recent call last):\n  File "main.py", line 4, in <module>\n    print(max(squares))\n          ~~~^^^^^^^^^\nValueError: max() iterable argument is empty',
      match: 'ValueError: max() iterable argument is empty',
      why: 'sum has used it up. For two uses, make a list: square brackets.',
      fix: prog`
squares = [x * x
           for x in [1, 2, 3]]
print(sum(squares))
print(max(squares))
`,
      out: '14\n9\n',
    },
    late: {
      code: prog`
factor = 2
scaled = (x * factor
          for x in [1, 2])
factor = 10
print(list(scaled))
`,
      line: [4, 2],
      kind: 'wrong',
      shows: '[10, 20]\n',
      why: 'The generator reads factor when it runs, at list, and there it is 10 already. Use another name, or a list at once.',
      fix: prog`
factor = 2
scaled = [x * factor
          for x in [1, 2]]
factor = 10
print(scaled)
`,
      out: '[2, 4]\n',
    },
    'no-from': {
      code: prog`
def down(n):
    if n > 0:
        yield n
        down(n - 1)

print(*down(3))
`,
      line: 4,
      kind: 'wrong',
      shows: '3\n',
      why: 'down(n - 1) makes a new generator, and nobody asks it for anything. yield from hands its values on.',
      fix: prog`
def down(n):
    if n > 0:
        yield n
        yield from down(n - 1)

print(*down(3))
`,
      out: '3 2 1\n',
    },
  },
  arrange: {
    evens: {
      before: 'from itertools import islice\n',
      lines: ['def evens():', '    n = 0', '    while {{True|n < 3}}:', '        {{yield|return}} n', '        n += 2'],
      after: '\nprint(*islice(evens(), 3))',
      out: '0 2 4\n',
    },
    errors: {
      before: 'log = ["INFO start",\n       "ERROR disk full",\n       "INFO stop"]\n',
      lines: ['rows = (line.split(" ", 1) for line in {{log|rows}})', 'errors = (text for kind, text in rows {{if|for}} kind == "ERROR")', 'big = (text.upper() for text in {{errors|log}})', 'print(*big)'],
      out: 'DISK FULL\n',
    },
  },
  makes: {
    collatz: {
      starter: 'def steps(n):\n    yield n  # your code here\n\nvalues = list(steps(int(input())))\nprint(*values)\nprint(len(values))\n',
      idiom: 'The generator only says which values there are. Printing, counting or stopping is up to the caller.',
    },
    ratio: {
      starter: 'def above(marks):\n    average = 0  # your code here\n    return average, 0\n\nmarks = (int(x) for x in input().split())\naverage, count = above(marks)\nprint(f"{average:.1f} {count}")\n',
      idiom: 'A function that goes through its argument twice makes a list of it in its first line.',
    },
    average: {
      starter: 'import sys\n\ndef numbers(lines):\n    for line in lines:\n        yield float(line)  # your code here\n\ndef averages(xs):\n    yield 0  # your code here\n\nfor a in averages(numbers(sys.stdin)):\n    print(f"{a:.1f}")\n',
      idiom: 'One small generator per job. Each can be tested alone, with a plain list.',
    },
    flat: {
      starter: 'import json\n\ndef flat(x):\n    yield 0  # your code here\n\nvalues = list(flat(json.loads(input())))\nprint(*values)\nprint(sum(values))\n',
      idiom: 'For exactly one level, `itertools.chain.from_iterable(rows)` is there already.',
    },
  },
}
export default pack
