import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Testing in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-test-guard': prog`
# version 1                      @start
def cost(weight):
  if weight <= 500: return 40  # @v1,fix
  if weight <= 2000: return 70
  return 100

# version 2: one line differs
  if weight < 500: return 40   # @change,run,miss

# the tests
check(cost(100), 40)
check(cost(middle), want)
check(cost(3000), 100)
`,
    'pl-test-edges': prog`
# limit is {=limit}                  @start
def up_to(w):                      # @start
  if w <= limit: return 40
  return 70

def below(w):
  if w < limit: return 40          # @differ
  return 70

for d in range(-2, 3):
  w = limit + d
  check(below(w), up_to(w))        # @same
# keep: limit, and its neighbours    @done
`,
    'pl-test-ring': prog`
# tests                              @start
check(plural(3, "pen"), "3 pens")  # @red1
check(plural(5, "pen"), "5 pens")  # @red2
check(plural(1, "pen"), "1 pen")   # @red3

# round 1
return "3 pens"                    # @green1,tidy1
# round 2
return f"{n} {word}s"              # @green2
# round 3
if n == 1: return f"{n} {word}"    # @green3
return f"{n} {word}s"
# tidied
ending = "" if n == 1 else "s"     # @tidy3
return f"{n} {word}{ending}"       # @done
`,
    'pl-test-fresh': prog`
cart = []                # @shared,why

def test_1():
  cart.extend([40, 20])  # @one
  check(sum(cart), 60)   # @one-check

def test_2():
  cart.append(5)         # @two
  check(sum(cart), 5)    # @two-check
@@ own
def test_1():
  cart = []              # @own,fresh
  cart.extend([40, 20])  # @one
  check(sum(cart), 60)   # @one-check

def test_2():
  cart = []              # @own,fresh
  cart.append(5)         # @two
  check(sum(cart), 5)    # @two-check
`,
    'pl-test-tool': {
      code: prog`
class TestCost(unittest.TestCase):  # @start,find

  def test_small(self):             # @small
    self.assertEqual(
      cost(100), 40)

  def test_edge(self):              # @edge
    self.assertEqual(               # @report
      cost(500), 40)                # @report

  def test_large(self):             # @large
    self.assertEqual(
      cost(3000), 100)
`,
      words: {
        tool: 'python3 -m unittest',
        tests: 'test_prices.py',
        code: 'prices.py',
        small: 'test_small',
        edge: 'test_edge',
        large: 'test_large',
        finds: 'unittest opens files named test… and runs methods named test_….',
        report: 'The report: AssertionError: 70 != 40, and FAILED (failures=1).',
      },
    },
  },
  syntax: {
    check: [
      ['assert', 'stops the program if what follows is false'],
      ' ',
      ['cost(500)', 'what the program gives'],
      ' == ',
      ['40', 'what it should give'],
      ', ',
      ['"500 g is still small"', 'shown when it fails'],
    ],
    sweep: [
      'for n in ',
      ['range(1001)', 'every number from 0 to 1000'],
      ':\n    assert ',
      ['quick(n)', 'the new, clever way'],
      ' == ',
      ['slow(n)', 'the old way you trust'],
      ', ',
      ['n', 'which number it was'],
    ],
    texts: [
      'assert ',
      ['plural(1, "pen")', 'the text it gives'],
      ' ',
      ['==', 'compares the texts letter by letter'],
      ' ',
      ['"1 pen"', 'the text you want, written out'],
    ],
    setup: [
      'class TestCart(unittest.TestCase):\n    def ',
      ['setUp', 'this name runs before every test'],
      '(self):\n        ',
      ['self.cart = []', 'a new, empty list each time'],
      '\n\n    def test_total(self):\n        ',
      ['self.cart', 'this test’s own cart'],
      '.append(40)',
    ],
    tool: [
      'class TestCost(',
      ['unittest.TestCase', 'makes this a group of tests'],
      '):\n    def ',
      ['test_edge', 'begins with test, so it is found'],
      '(self):\n        self.',
      ['assertEqual', 'compares, and shows both if they differ'],
      '(cost(500), 40)',
    ],
  },
  bridge: {
    check: {
      code: prog`
assert cost(500) == 40
`,
      rows: {
        check: { code: 'assert x == y', look: 'assert x == y' },
        after: { code: 'AssertionError', look: 'AssertionError' },
        off: { code: 'yes: python3 -O', look: '-O', note: 'Then every assert is left out.' },
      },
    },
    sweep: {
      code: prog`
for n in range(1001):
    assert quick(n) == slow(n)
`,
      rows: {
        loop: { code: 'for n in range(1001):', look: 'range' },
        tool: { code: 'Hypothesis', look: 'hypothesis' },
      },
    },
    texts: {
      code: prog`
assert plural(1, "pen") == "1 pen"
`,
      rows: {
        equal: { code: 'a == b', look: '==', means: 'text' },
        sign: { code: 'a == b: same letters?', look: '==?', means: 'text', note: '`is` asks whether they are one object.' },
      },
    },
    setup: {
      code: prog`
def setUp(self):
    self.cart = []
`,
      rows: {
        before: { code: 'def setUp(self):', look: 'setUp' },
        order: { code: 'by name', look: 'name', note: 'test_a before test_b, wherever they stand in the file.' },
      },
    },
    tool: {
      code: prog`
import unittest

class TestCost(unittest.TestCase):
    def test_edge(self):
        self.assertEqual(cost(500), 40)
`,
      rows: {
        comes: { code: 'unittest', look: 'unittest' },
        often: { code: 'pytest', look: 'pytest', note: 'There, a plain `assert` in a function is enough.' },
        run: { code: 'python3 -m unittest', look: 'python3 -m unittest' },
        find: { code: 'def test_…', look: 'test_' },
      },
    },
  },
  labs: {
    rewrite: {
      code: prog`
def cost(weight):
    if weight < 500: return 40
    if weight <= 2000: return 70
    return 100

def check(weight, want):
    got = cost(weight)
    print("ok" if got == want else "FAIL", weight)

check(100, 40)
check(500, 40)
check(3000, 100)
`,
      out: 'ok 100\nFAIL 500\nok 3000\n',
    },
    five: {
      code: prog`
def cost(weight):
    return 40 if weight < 500 else 70

tests = [(1, 40), (250, 40), (499, 40), (501, 70), (900, 70)]
failed = 0
for weight, want in tests:
    if cost(weight) != want:
        failed += 1
print("failed:", failed)
`,
      out: 'failed: 0\n',
    },
    zero: {
      code: prog`
def plural(n, word):
    ending = "s" if n > 1 else ""
    return f"{n} {word}{ending}"

print(plural(3, "pen"))
print(plural(1, "pen"))
print(plural(0, "pen"))
`,
      out: '3 pens\n1 pen\n0 pen\n',
    },
    again: {
      code: prog`
cart = []

def test_total():
    cart.append(40)
    cart.append(20)
    print("total", sum(cart))

test_total()
test_total()
`,
      out: 'total 60\ntotal 120\n',
    },
    runner: {
      code: prog`
def cost(weight):
    if weight <= 500: return 40
    if weight < 2000: return 70
    return 100

tests = [(100, 40), (2000, 70), (3000, 100)]
passed = 0
for weight, want in tests:
    if cost(weight) == want:
        passed += 1
    else:
        print("FAIL", weight)
print(passed, "of", len(tests), "passed")
`,
      out: 'FAIL 2000\n2 of 3 passed\n',
    },
  },
  breaks: {
    fail: {
      code: prog`
def cost(weight):
    if weight <= 500: return 40
    if weight < 2000: return 70
    return 100

assert cost(2000) == 70, "2000 g is still medium"
print("all fine")
`,
      line: 3,
      kind: 'runtime',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 6, in <module>\n    assert cost(2000) == 70, "2000 g is still medium"\n           ^^^^^^^^^^^^^^^^\nAssertionError: 2000 g is still medium\n',
      match: 'AssertionError: 2000 g is still medium',
      why: 'The test is right: 2000 belongs to the medium parcels. `<` leaves it out, `<=` takes it in.',
      fix: prog`
def cost(weight):
    if weight <= 500: return 40
    if weight <= 2000: return 70
    return 100

assert cost(2000) == 70, "2000 g is still medium"
print("all fine")
`,
      out: 'all fine\n',
    },
    empty: {
      code: prog`
def show(marks):
    print("average", sum(marks) // len(marks))

show([80, 90])
show([])
`,
      line: 2,
      kind: 'runtime',
      shows: 'average 85\nTraceback (most recent call last):\n  File "main.py", line 5, in <module>\n    show([])\n    ~~~~^^^^\n  File "main.py", line 2, in show\n    print("average", sum(marks) // len(marks))\n                     ~~~~~~~~~~~^^~~~~~~~~~~~\nZeroDivisionError: integer division or modulo by zero\n',
      match: 'ZeroDivisionError',
      why: 'With no marks it divides by 0. The empty list is an edge, and no test had asked for it. The repair says so instead of making up a mark.',
      fix: prog`
def show(marks):
    if not marks:
        print("no marks")
        return
    print("average", sum(marks) // len(marks))

show([80, 90])
show([])
`,
      out: 'average 85\nno marks\n',
    },
    self: {
      code: prog`
def plural(n, word):
    return f"{n} {word}s"

got = plural(1, "pen")
want = plural(1, "pen")
print("ok" if got == want else f"FAIL: {got}, not {want}")
`,
      line: 5,
      kind: 'wrong',
      shows: 'ok\n',
      why: 'The function is compared with itself, so it always agrees. Write the answer you want by hand, and the test can see the mistake.',
      fix: prog`
def plural(n, word):
    return f"{n} {word}s"

got = plural(1, "pen")
want = "1 pen"
print("ok" if got == want else f"FAIL: {got}, not {want}")
`,
      out: 'FAIL: 1 pens, not 1 pen\n',
    },
  },
  arrange: {
    around: {
      before: 'limits = [500, 2000]',
      lines: ['for limit in limits:', '    for step in {{[-1, 0, 1]|[0, 1, 2]}}:', '        print({{limit + step|limit * step}})'],
      out: '499\n500\n501\n1999\n2000\n2001\n',
    },
    aaa: {
      lines: [
        'cart = {{[]|[60]}}',
        'cart.append(40)',
        'cart.append(20)',
        'total = {{sum(cart)|len(cart)}}',
        'print("ok" if total == 60 else "FAIL")',
      ],
      out: 'ok\n',
      free: [[1, 2]],
    },
  },
  makes: {
    changed: {
      starter: 'numbers = [int(w) for w in input().split()]\n\n# your code here\n',
      idiom: '`zip(was, now)` walks two lists side by side, so no index is needed.',
    },
    differ: {
      starter: prog`
def slow(n):
    digits = 1
    while n >= 10:
        n //= 10
        digits += 1
    return digits

def quick(n):
    if n < 10: return 1
    if n < 100: return 2
    if n <= 1000: return 3
    return 4

top = int(input())
# your code here
`,
      idiom: 'A `for … else` fits here: the `else` part runs only when no `break` happened.',
    },
    ago: {
      starter: 'def ago(minutes):\n    return "just now"    # your code here\n\nfor word in input().split():\n    print(ago(int(word)))\n',
      idiom: '`divmod(minutes, 60)` gives the hours and the minutes left over in one step.',
    },
    carts: {
      starter: 'total = 0\nfor word in input().split():\n    pass    # your code here\n',
      idiom: 'Python programmers would keep the prices in a list and print `sum(cart)`.',
    },
    report: {
      starter: 'words = input().split()\n\n# your code here\n',
      idiom: 'Unpacking, `name, got, want = …`, gives each piece a name of its own.',
    },
  },
  projects: {
    tool: {
      files: [
        { name: 'test_prices.py', code: prog`
import unittest
from prices import cost

class TestCost(unittest.TestCase):
    def test_small(self):
        self.assertEqual(cost(100), 40)

    def test_edge(self):
        self.assertEqual(cost(500), 40)

    def test_large(self):
        self.assertEqual(cost(3000), 100)
` },
        { name: 'prices.py', code: prog`
def cost(weight):
    if weight < 500: return 40
    if weight <= 2000: return 70
    return 100
` },
      ],
      run: [
        { cmd: 'python3 -m unittest', out: 'F..\n======================================================================\nFAIL: test_edge (test_prices.TestCost.test_edge)\n----------------------------------------------------------------------\nTraceback (most recent call last):\n…\nAssertionError: 70 != 40\n\n----------------------------------------------------------------------\nRan 3 tests in …s\n\nFAILED (failures=1)\n', fails: true },
      ],
    },
  },
}
export default pack
