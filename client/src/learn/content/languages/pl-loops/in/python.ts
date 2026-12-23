import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Loops in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-loop-ring': {
      code: prog`
n = {=n}                # @start
while n > 0:         # @test,stop
    print(n)         # @body
    n -= 1           # @step
print("go!")     # @after
`,
      words: { before: 'n = {n}', test: 'n > 0', body: 'print(n)', step: 'n -= 1', after: 'print("go!")' },
    },
    'pl-loop-do': {
      code: prog`
count = 0            # @start
while True:
    count += 1       # @body
    n //= 10      # @step
    if not n > 0:    # @test
        break
print(count)         # @after
`,
      words: { before: 'count = 0', body: 'count += 1', step: 'n //= 10', test: 'n > 0', after: 'print(count)' },
    },
    'pl-loop-for': {
      code: prog`
for i in range(n):   # @start,test,exit
    print(i)         # @body
# the next line        @after
`,
      words: { before: 'range({n})', test: 'i in range({n})', body: 'print(i)', after: 'the next line' },
    },
    'pl-loop-each': prog`
total = 0            # @start
for m in marks:      # @next
    total += m       # @add
print(total)         # @after
`,
    'pl-loop-jump': {
      code: prog`
total = 0            # @start
for v in values:     # @next
    if v == 0:       # @look
        continue     # @skip
    if v < 0:
        break        # @stop
    total += v       # @add
print(total)         # @after
`,
      words: { before: 'total = 0', next: 'v in values', look: 'if v …', add: 'total += v', after: 'print(total)' },
    },
    'pl-loop-grid': prog`
for r in range(3):              # @start,row
    for c in range(3):          # @look
        if grid[r][c] == x:
            print(r)            # @hit
            break
# both loops are done             @after
`,
    'pl-loop-max': prog`
best = a[0]          # @start
for x in a:
    if x > best:     # @cmp,hold
        best = x     # @new
print(best)          # @done
`,
  },
  syntax: {
    while: [
      ['while', 'go round again as long as the test is true'],
      ' ',
      ['n > 0', 'the test: asked before every pass'],
      [':', 'the body starts on the next line'],
      '\n',
      ['    print(n)', 'the body: moved in by four spaces'],
      '\n    ',
      ['n -= 1', 'the update: moves n towards the end'],
      '\n',
      ['print("go!")', 'not moved in, so it runs after the loop'],
    ],
    for: [
      ['for', 'once for every number it is given'],
      ' ',
      ['i', 'holds the number of this pass'],
      ' in ',
      ['range(', 'hands out numbers one at a time'],
      ['0', 'the first number'],
      ', ',
      ['5', 'stop before this one'],
      '):\n    ',
      ['print(i)', 'the body: runs five times, for 0 to 4'],
    ],
    list: [
      ['marks = [72, 35, 90]', 'three numbers in a row, under one name'],
      '\n',
      ['marks[0]', 'the first one, 72: places count from 0'],
      '\n',
      ['marks[1]', 'the second one, 35'],
      '\n',
      ['len(marks)', 'how many there are: 3'],
    ],
    each: [
      ['for', 'once for every item'],
      ' ',
      ['m', 'the item of this pass; you choose the name'],
      ' ',
      ['in', 'take them from here'],
      ' ',
      ['marks', 'the list to walk'],
      ':\n    ',
      ['total += m', 'the body uses the item, no position needed'],
    ],
    jumps: [
      'for v in values:\n    if v == 0:\n        ',
      ['continue', 'skip the rest of this pass; take the next item'],
      '\n    if v < 0:\n        ',
      ['break', 'leave the loop now'],
      '\n    ',
      ['total += v', 'reached only when neither happened'],
    ],
    largest: [
      ['best = a[0]', 'true at the start: one item, and it is the largest'],
      '\n',
      ['for x in a:', 'look at one more item each pass'],
      '\n    ',
      ['if x > best:', 'would the sentence be false now?'],
      '\n        ',
      ['best = x', 'make it true again'],
      '\n',
      ['print(best)', 'every item was looked at, so it is the answer'],
    ],
  },
  bridge: {
    while: {
      code: 'while n > 0:\n    print(n)\n    n -= 1',
      rows: {
        test: { code: 'while n > 0:', look: 'while:' },
        block: { code: 'the lines moved in', look: 'indent', note: 'The spaces are part of the language: they say what is inside.' },
        step: { code: 'n -= 1', look: '-=', note: 'There is no `n--`.' },
        tenth: { code: 'n / 10', look: '/', means: 'fraction', note: '4721 / 10 is 472.1. For the whole part, write `n // 10`.' },
        forever: { code: 'while True:', look: 'while:' },
      },
    },
    for: {
      code: 'for i in range(5):\n    print(i)',
      rows: {
        up: { code: 'range(5)', look: 'range' },
        both: { code: 'range(1, 6)', look: 'range', note: 'The end is never included, so write one more.' },
        down: { code: 'range(5, 0, -1)', look: 'range' },
        twos: { code: 'range(0, 10, 2)', look: 'range' },
        inside: { code: 'i += 2', look: '+=', means: 'ignored', note: 'Changes nothing: the next number still comes from the range.' },
      },
    },
    each: {
      code: 'for m in marks:\n    total += m',
      rows: {
        item: { code: 'for m in marks:', look: 'in:' },
        index: { code: 'for i, m in enumerate(marks):', look: 'enumerate' },
        letters: { code: 'for ch in word:', look: 'in:' },
        change: { code: 'm = 0', look: 'assign', means: 'copy', note: 'The list stays as it was. Write `marks[i] = 0`.' },
      },
    },
    jumps: {
      code: 'for v in values:\n    if v == 0:\n        continue\n    if v < 0:\n        break\n    total += v',
      rows: {
        break: { code: 'break', look: 'break' },
        continue: { code: 'continue', look: 'continue' },
        label: { none: true, instead: 'Put the loops in a function and `return`.' },
        else: { code: 'for … else:', look: 'else', only: true, note: 'The `else` runs when the loop ended without a `break`.' },
        value: { none: true, instead: 'Keep the value in a variable, then `break`.' },
      },
    },
    largest: {
      code: 'best = a[0]\nfor x in a:\n    if x > best:\n        best = x',
      rows: {
        built: { code: 'max(a)', look: 'max()' },
        lowest: { code: 'float("-inf")', look: 'inf' },
      },
    },
  },
  labs: {
    digits: {
      code: prog`
n = int(input())
digits = 0
while n > 0:
    digits += 1
    n //= 10
print("digits:", digits)
`,
      out: 'digits: 4\n',
    },
    'digits-zero': {
      code: prog`
n = int(input())
digits = 0
while True:
    digits += 1
    n //= 10
    if n == 0:
        break
print("digits:", digits)
`,
      out: 'digits: 1\n',
    },
    evens: {
      code: prog`
for i in range(0, 10, 2):
    print(i)
`,
      out: '0\n2\n4\n6\n8\n',
    },
    passed: {
      code: prog`
marks = [72, 35, 90, 58]
passed = 0
for m in marks:
    if m >= 40:
        passed += 1
print("passed", passed, "of", len(marks))
`,
      out: 'passed 3 of 4\n',
    },
    'skip-stop': {
      code: prog`
total = 0
for v in [4, 0, 7, -2, 5]:
    if v == 0:
        continue
    if v < 0:
        break
    total += v
print("sum", total)
`,
      out: 'sum 11\n',
    },
    grid: {
      code: prog`
grid = [[1, 2, 3], [4, 8, 6], [7, 8, 9]]
found = False
for r in range(3):
    for c in range(3):
        if grid[r][c] == 8:
            print(f"row {r}, column {c}")
            found = True
            break              # leaves the inner loop
    if found:
        break                  # leaves the outer one
`,
      out: 'row 1, column 1\n',
    },
    tie: {
      code: prog`
a = [5, 9, 2, 9]
first = last = 0
for i in range(1, len(a)):
    if a[i] > a[first]:
        first = i
    if a[i] >= a[last]:
        last = i
print("first", first)
print("last", last)
`,
      out: 'first 1\nlast 3\n',
    },
    collatz: {
      code: prog`
n = int(input())
passes = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    passes += 1
print("passes:", passes)
`,
      out: 'passes: 8\n',
    },
  },
  breaks: {
    'no-update': {
      code: prog`
n = 3
while n > 0:
    print(n)
print("go!")
`,
      line: 3,
      missing: true,
      kind: 'forever',
      shows: '3\n3\n3\n3\n3\n3\n3\n3\n',
      why: 'n is 3 for ever, so the test is always true. Something in the body has to change n.',
      fix: prog`
n = 3
while n > 0:
    print(n)
    n -= 1
print("go!")
`,
      out: '3\n2\n1\ngo!\n',
    },
    'off-by-one': {
      code: prog`
total = 0
for i in range(1, 5):
    total += i
print(total)
`,
      line: 2,
      kind: 'wrong',
      shows: '10\n',
      why: 'range(1, 5) stops before 5, so the 5 was never added.',
      fix: prog`
total = 0
for i in range(1, 6):
    total += i
print(total)
`,
      out: '15\n',
    },
    position: {
      code: prog`
marks = [72, 35, 90]
for m in marks:
    print(marks[m])
`,
      line: 3,
      kind: 'runtime',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 3, in <module>\n    print(marks[m])\n          ~~~~~^^^\nIndexError: list index out of range\n',
      match: 'IndexError: list index out of range',
      why: 'm is already the item, 72. `marks[72]` asks for a place that does not exist.',
      fix: prog`
marks = [72, 35, 90]
for m in marks:
    print(m)
`,
      out: '72\n35\n90\n',
    },
    'skipped-update': {
      code: prog`
i = 0
while i < 5:
    if i == 2:
        continue
    print(i)
    i += 1
`,
      line: [4, 6],
      kind: 'forever',
      shows: '0\n1\n',
      why: 'At 2, `continue` jumps over the update too. i stays 2, and the loop goes round in silence.',
      fix: prog`
for i in range(5):
    if i == 2:
        continue
    print(i)
`,
      out: '0\n1\n3\n4\n',
    },
    'from-zero': {
      code: prog`
a = [-8, -3, -5]
best = 0
for x in a:
    if x > best:
        best = x
print(best)
`,
      line: 2,
      kind: 'wrong',
      shows: '0\n',
      why: '0 is not in the list. "best is the largest so far" was false from the start, and nothing ever beat it.',
      fix: prog`
a = [-8, -3, -5]
best = a[0]
for x in a:
    if x > best:
        best = x
print(best)
`,
      out: '-3\n',
    },
  },
  arrange: {
    halves: { lines: ['n = 100', 'while {{n > 0|n < 0}}:', '    print(n)', '    n = {{n // 2|n - 2}}'], out: '100\n50\n25\n12\n6\n3\n1\n' },
    countdown: { lines: ['for i in range({{5|1}}, {{0|1}}, -1):', '    print(i)', 'print("go!")'], out: '5\n4\n3\n2\n1\ngo!\n' },
    total: { before: 'marks = [72, 35, 90, 58]', lines: ['total = {{0|1}}', 'for m in marks:', '    total {{+=|=}} m', 'print(total)'], out: '255\n' },
    search: { lines: ['for v in [3, 8, 5, 9]:', '    if v {{>|<}} 5:', '        print(v)', '        {{break|continue}}'], out: '8\n' },
    smallest: { before: 'a = [31, 12, 74, 55]', lines: ['best = {{a[0]|0}}', 'for x in a:', '    if x {{<|>}} best:', '        best = x', 'print(best)'], out: '12\n' },
  },
  makes: {
    doubling: { starter: 'goal = int(input())\n\n# your code here\n', idiom: '`money *= 2` and `days += 1`: the short forms are what everyone writes.' },
    table: { starter: 'n = int(input())\n\n# your code here\n', idiom: '`range(1, 6)`: the end is left out, so you name the number after 5.' },
    above: { starter: 'temps = [int(w) for w in input().split()]\n\n# your code here\n', idiom: '`for t in temps`: no positions when you only need the items.' },
    'first-negative': { starter: 'xs = [int(w) for w in input().split()]\n\n# your code here\n', idiom: '`for i, x in enumerate(xs)`: nobody counts `i` by hand.' },
    streak: { starter: 'days = [int(w) for w in input().split()]\n\n# your code here\n', idiom: '`best = max(best, now)` says it in one line.' },
  },
  questions: {
    'lp-while-count': { code: 'n = 50\nwhile n > 1:\n    n = n // 2' },
    'lp-while-forever': { code: 'i = 1\nwhile i != 10:\n    i += 2' },
    'lp-for-range': { code: 'for i in range(2, 10, 3):\n    print(i)' },
    'lp-each-js': { code: 'for x in [10, 20]:\n    print(x)' },
    'lp-brk-trace': { code: 's = 0\nfor v in [3, -1, 4, 0, 6, 2]:\n    if v < 0:\n        continue\n    if v == 0:\n        break\n    s += v\nprint(s)' },
    'lp-brk-inner': { code: 'for r in range(3):\n    for c in range(3):\n        if c == 1:\n            break\n        print(r, c)' },
  },
}
export default pack
