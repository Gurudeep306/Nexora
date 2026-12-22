import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-dbg-crash': {
      words: { none: 'None', msg: 'AttributeError' },
      code: prog`
def report(name):
    s = find(students, name)     # @find,back
    print(s.mark)                # @stop

report(name)                     # @call,cause`,
    },
    'pl-dbg-shrink': prog`
def largest(xs):
    best = xs[0]
    last = len(xs) - 1           # @done
    for i in range(1, last):
        if xs[i] > best:
            best = xs[i]
    return best

print(largest(xs))               # @start
print(largest(part))             # @cut`,
    'pl-dbg-freeze': prog`
total = 0                        # @start
for m in marks:                  # @hand
    total = m                    # @pause,done
print(total)`,
    'pl-dbg-halves': prog`
lo, hi = 0, 8                    # @start
while hi - lo > 1:
    mid = (lo + hi) // 2
    if right_after(mid):         # @look
        lo = mid                 # @right
    else:
        hi = mid                 # @wrong
print("step", lo + 1)            # @done`,
    'pl-dbg-table': prog`
# first version                  # @start
return y % 4 == 0                # @first

# second version
return y % 4 == 0 and y % 100 != 0 # @second

# third version
return (y % 4 == 0
        and y % 100 != 0
        or y % 400 == 0)         # @third,done`,
  },
  syntax: {
    message: [
      ['Traceback (most recent call last):', 'the calls follow, the newest at the bottom'],
      '\n  File "main.py", ',
      ['line 15, in <module>', 'where the first call was made'],
      '\n    report("Zoya")\n  File "main.py", ',
      ['line 13, in report', 'where it stopped'],
      '\n    print(s.mark)\n',
      ['AttributeError', 'the kind of error'],
      ': ',
      ["'NoneType' object", 's is None: there is nothing there'],
      ' ',
      ["has no attribute 'mark'", 'what could not be done with it'],
    ],
    repeat: [
      ['assert', 'stops with an error if this is not true'],
      ' ',
      ['largest([4, 9])', 'the smallest list that fails'],
      ' ',
      ['== 9', 'the answer you worked out yourself'],
      ', ',
      ['"last one missed"', 'shown when it fails'],
    ],
    look: [
      'print(',
      ['f"{i=} {total=}"', 'shows each name with its value'],
      ', ',
      ['file=sys.stderr', 'goes to the error output, beside the answer'],
      ')',
    ],
    halve: [
      ['mid', 'the step to look at next'],
      ' = (',
      ['lo', 'up to here everything was right'],
      ' + ',
      ['hi', 'from here on it was wrong'],
      ') ',
      ['// 2', 'halves, and drops the half'],
    ],
    tests: [
      'for ',
      ['year, want', 'the input and the expected answer'],
      ' in ',
      ['[(2024, True), (1900, False)]', 'one pair for each test'],
      ':\n    got = leap(year)\n    if ',
      ['got != want', 'only failures speak'],
      ':\n        print(',
      ['year, got, want', 'all you need to repeat it'],
      ')',
    ],
  },
  bridge: {
    message: {
      code: prog`
s = find(students, "Zoya")
print(s.mark)`,
      rows: {
        says: { code: "'NoneType' object has no attribute", look: 'NoneType' },
        line: { code: 'at the end, last “line …”', look: 'last lines' },
        before: { code: 'no', look: 'no', note: 'A type checker such as mypy can find it.' },
      },
    },
    repeat: {
      code: prog`
assert largest([4, 9]) == 9`,
      rows: {
        claim: { code: 'assert a == b', look: 'assert' },
        fails: { code: 'AssertionError', look: 'stops with an error' },
        always: { code: 'yes', look: 'yes', note: 'Unless it is started with `python -O`.' },
      },
    },
    look: {
      code: prog`
for i, m in enumerate(marks):
    total = m
    print(i, total, file=sys.stderr)`,
      rows: {
        print: { code: 'print(x, file=sys.stderr)', look: 'stderr' },
        pause: { code: 'breakpoint()', look: 'a line in the program' },
        tool: { code: 'pdb', look: 'pdb' },
      },
    },
    halve: {
      code: prog`
while hi - lo > 1:
    mid = (lo + hi) // 2`,
      rows: {
        mid: { code: '(lo + hi) // 2', look: '//' },
        loop: { code: 'while hi - lo > 1:', look: 'while c:' },
        early: { code: 'sys.exit()', look: 'exit()' },
      },
    },
    tests: {
      code: prog`
for year, want in [(2024, True), (1900, False)]:
    if leap(year) != want:
        print(year)`,
      rows: {
        table: { code: '[(2024, True), …]', look: 'list of pairs' },
        tool: { code: 'pytest', look: 'pytest' },
        run: { code: 'pytest', look: 'pytest' },
      },
    },
  },
  labs: {
    message: {
      code: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

students = [Student("Asha", 82), Student("Ravi", 74)]

def find(name):
    for s in students:
        if s.name == name:
            return s
    return None

for name in ["Ravi", "Zoya"]:
    s = find(name)
    if s is None:
        print("no", name)
    else:
        print(s.mark)
`,
      out: '74\nno Zoya\n',
    },
    repeat: {
      code: prog`
def largest(xs):
    best = xs[0]
    for i in range(1, len(xs) - 1):
        if xs[i] > best:
            best = xs[i]
    return best

print(largest([9, 4]))
print(largest([4, 9]))
`,
      out: '9\n4\n',
    },
    look: {
      code: prog`
marks = [70, 80, 60]
total = 0
for m in marks:
    total = m
    print("mark", m, "total", total)
`,
      out: 'mark 70 total 70\nmark 80 total 80\nmark 60 total 60\n',
    },
    halve: {
      code: prog`
def discount(price):
    return price + price // 10

def delivery(price):
    return price + 40

def tax(price):
    return price + price // 10

price = 200
for step in [discount, delivery, tax]:
    price = step(price)
    print(price)
`,
      out: '220\n260\n286\n',
    },
    tests: {
      code: prog`
def leap(y):
    return y % 4 == 0 and y % 100 != 0

for year, want in [(2023, False), (1900, False), (2000, True)]:
    print(year, "ok" if leap(year) == want else "wrong")
`,
      out: '2023 ok\n1900 ok\n2000 wrong\n',
    },
  },
  breaks: {
    message: {
      code: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

students = [Student("Asha", 82), Student("Ravi", 74)]

def find(name):
    for s in students:
        if s.name == name:
            return s
    return None

for name in ["Asha", "Zoya", "Ravi"]:
    s = find(name)
    print(s.mark)
`,
      kind: 'runtime',
      line: 18,
      shows: "82\nAttributeError: 'NoneType' object has no attribute 'mark'",
      match: "'NoneType' object has no attribute 'mark'",
      why: 'The first report worked. For Zoya, find handed back None, and None has no mark. Ravi was never reached.',
      fix: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

students = [Student("Asha", 82), Student("Ravi", 74)]

def find(name):
    for s in students:
        if s.name == name:
            return s
    return None

for name in ["Asha", "Zoya", "Ravi"]:
    s = find(name)
    if s is None:
        print("no", name)
    else:
        print(s.mark)
`,
      out: '82\nno Zoya\n74\n',
    },
    repeat: {
      code: prog`
def evens(xs):
    count = 0
    for i in range(1, len(xs)):
        if xs[i] % 2 == 0:
            count += 1
    return count

print(evens([4, 7, 8, 10]))
`,
      kind: 'wrong',
      line: 3,
      shows: '2\n',
      why: 'There are three. Make the list smaller: [4] gives 0. The loop starts at 1 and never sees number 0.',
      fix: prog`
def evens(xs):
    count = 0
    for i in range(len(xs)):
        if xs[i] % 2 == 0:
            count += 1
    return count

print(evens([4, 7, 8, 10]))
`,
      out: '3\n',
    },
    look: {
      code: prog`
marks = [70, 30, 90]
passed = 0
i = 0
while i < len(marks):
    print("looking at", marks[i])
    if marks[i] >= 40:
        passed += 1
        i += 1
print(passed, "passed")
`,
      kind: 'forever',
      line: [8, 6],
      shows: 'looking at 70\nlooking at 30\nlooking at 30\nlooking at 30\nlooking at 30\n',
      why: 'The printed line gives it away: i stops moving at 30. The step to the next mark sits inside the if.',
      fix: prog`
marks = [70, 30, 90]
passed = 0
i = 0
while i < len(marks):
    print("looking at", marks[i])
    if marks[i] >= 40:
        passed += 1
    i += 1
print(passed, "passed")
`,
      out: 'looking at 70\nlooking at 30\nlooking at 90\n2 passed\n',
    },
    halve: {
      code: prog`
total = 3725
hours = total // 3600
minutes = total // 60
seconds = total % 60
print(hours, "h", minutes, "min", seconds, "s")
`,
      kind: 'wrong',
      line: 3,
      shows: '1 h 62 min 5 s\n',
      why: 'Hours and seconds are right, so the middle step is broken. 62 minutes still contain the full hour.',
      fix: prog`
total = 3725
hours = total // 3600
minutes = total % 3600 // 60
seconds = total % 60
print(hours, "h", minutes, "min", seconds, "s")
`,
      out: '1 h 2 min 5 s\n',
    },
    tests: {
      code: prog`
def area(w, h):
    return w * h

for w, h, want in [(2, 3, 6), (3, 4, 12), (5, 1, 6)]:
    got = area(w, h)
    if got == want:
        print(w, h, "ok")
    else:
        print(w, h, "got", got, "want", want)
`,
      kind: 'wrong',
      line: 4,
      shows: '2 3 ok\n3 4 ok\n5 1 got 5 want 6\n',
      why: '5 times 1 is 5, so area is right. The expected answer was wrong. Check the test too before you change the code.',
      fix: prog`
def area(w, h):
    return w * h

for w, h, want in [(2, 3, 6), (3, 4, 12), (5, 1, 5)]:
    got = area(w, h)
    if got == want:
        print(w, h, "ok")
    else:
        print(w, h, "got", got, "want", want)
`,
      out: '2 3 ok\n3 4 ok\n5 1 ok\n',
    },
  },
  arrange: {
    case: {
      before: prog`
def largest(xs):
    best = xs[0]
    for i in range(1, len(xs) - 1):
        if xs[i] > best:
            best = xs[i]
    return best
`,
      lines: [
        'got = largest([4, 9])',
        'want = {{9|4}}',
        'if got {{==|!=}} want:',
        '    print("right")',
        'else:',
        '    print("got", {{got|want}}, "want", want)',
      ],
      free: [[0, 1]],
      out: 'got 4 want 9\n',
    },
    table: {
      before: prog`
def leap(y):
    return y % 4 == 0

tests = [(2024, True), (2023, False), (1900, False)]`,
      lines: [
        'failed = 0',
        'for year, want in tests:',
        '    if leap(year) {{!=|==}} want:',
        '        failed += {{1|failed}}',
        'print({{failed|want}}, "failed")',
      ],
      out: '1 failed\n',
    },
  },
  makes: {
    message: {
      idiom: '`if s is None:` right after the call, before the first use.',
      starter: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

students = [Student("Asha", 82), Student("Ravi", 74), Student("Meena", 91)]

def find(name):
    for s in students:
        if s.name == name:
            return s
    return None

for _ in range(int(input())):
    s = find(input().strip())
    print(s.mark)
`,
    },
    repeat: {
      idiom: '`min(xs)` is ready. In a loop of your own, start from `xs[0]`.',
      starter: prog`
def smallest(xs):
    best = 0
    for x in xs:
        if x < best:
            best = x
    return best

input()
print(smallest([int(word) for word in input().split()]))
`,
    },
    look: {
      idiom: '`best = max(best, run)` replaces the inner if.',
      starter: prog`
def streak(marks):
    run = 0
    best = 0
    for m in marks:
        if m >= 40:
            run += 1
            if run > best:
                best = run
    return best

input()
print(streak([int(word) for word in input().split()]))
`,
    },
    halve: {
      idiom: 'Whole rupees and `//`: money is not kept in floats.',
      starter: prog`
def subtotal(count, price):
    return count * price

def discount(amount):
    if amount >= 100:
        return amount // 10
    return amount

def delivery(amount):
    if amount >= 200:
        return amount
    return amount + 20

count, price = map(int, input().split())
print(delivery(discount(subtotal(count, price))))
`,
    },
    tests: {
      idiom: 'Edges first in the tests: `for age, want in [(4, 0), (5, 50), …]`.',
      starter: prog`
def price(age):
    if age < 5:
        return 0
    if age < 17:
        return 50
    if age >= 17:
        return 100
    return 70

print(price(int(input())))
`,
    },
  },
}
export default pack
