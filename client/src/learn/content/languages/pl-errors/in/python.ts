import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-err-parse': prog`
total = 0                        # @start
for word in words:
    try:
        total += int(word)       # @try,add
    except ValueError:
        print("skip", word)      # @fail
print(total)                     # @done`,
    'pl-err-way': prog`
def price(item):                 # @price
    return MENU[item]            # @fail

def bill(item):                  # @bill
    p = price(item)
    return p + 5                 # @add

try:                             # @start
    print(bill("{=item}"))       # @show
except KeyError:
    print("no bill")             # @catch`,
    'pl-err-refuse': prog`
def take(n):                     # @start
    global balance
    if n > balance:
        raise ValueError         # @refuse
    balance -= n                 # @take

print(balance, "left")           # @done`,
    'pl-err-hide': prog`
for word in words:               # @start
    try:
        total += int(word)       # @read
        count += 1
    except ValueError:
        skipped += 1             # @bad
# hide it
print(total // len(words))       # @hide
# say it
print(total // count, skipped)   # @say`,
  },
  syntax: {
    catch: [
      ['try:', 'start of what may fail'],
      '\n    ',
      ['n = int(word)', 'if this fails, leave the block'],
      '\n',
      ['except', 'only runs after a failure'],
      ' ',
      ['ValueError', 'the kind of error you expect'],
      ':\n    n = 0',
    ],
    way: [
      'def bill(item):\n    p = ',
      ['price(item)', 'if this raises, bill ends here'],
      '\n    ',
      ['return p + 5', 'reached only if all went well'],
      '\n\ntry:\n    print(',
      ['bill("cake")', 'catches errors from any depth below'],
      ')\nexcept KeyError:\n    print("no bill")',
    ],
    refuse: [
      ['if n > balance:', 'check before anything changes'],
      '\n    ',
      ['raise', 'stop here and report an error'],
      ' ',
      ['ValueError', 'the kind: a value that makes no sense'],
      '(',
      ['"not enough"', 'the reason, for whoever reads it'],
      ')',
    ],
    quiet: [
      'def average(marks):\n    if ',
      ['not marks', 'true for an empty list'],
      ':\n        return ',
      ['None', 'says: there is no answer'],
      '\n    return sum(marks) // len(marks)\n\na = average([])\nif a ',
      ['is None', 'the caller has to look'],
      ':\n    print("no marks")',
    ],
  },
  bridge: {
    catch: {
      code: prog`
try:
    n = int(word)
except ValueError:
    n = 0
print(n)`,
      rows: {
        try: { code: 'int(word)', look: 'plain call', means: 'throws' },
        fail: { code: 'except ValueError:', look: 'except' },
        quiet: { code: 'the program stops', look: 'stops' },
      },
    },
    way: {
      code: prog`
def bill(item):
    p = price(item)
    return p + 5`,
      rows: {
        on: { code: 'write nothing', look: 'nothing', means: 'by itself' },
        see: { code: 'no', look: 'no', note: 'Only the function’s documentation says what it may raise.' },
        nobody: { code: 'Traceback …', look: 'stops with the calls', note: 'The last line names the error.' },
      },
    },
    refuse: {
      code: prog`
if n > balance:
    raise ValueError("not enough")
balance -= n`,
      rows: {
        refuse: { code: 'raise ValueError("…")', look: 'raise' },
        type: { code: 'ValueError', look: 'ValueError' },
        text: { code: 'str(e)', look: 'str(e)', note: 'With `except ValueError as e`.' },
      },
    },
    quiet: {
      code: prog`
def average(marks):
    if not marks:
        return None
    return sum(marks) // len(marks)`,
      rows: {
        only: { code: 'except ValueError:', look: 'except Kind' },
        none: { code: 'None', look: 'None', note: 'Compare with `is None`. A plain `if a:` also refuses 0.' },
        bug: { code: 'let it raise', look: 'let it pass' },
      },
    },
  },
  labs: {
    catch: {
      code: prog`
for word in ["7", "x", "5"]:
    try:
        n = int(word)
        print("read", n)
    except ValueError:
        print(word, "is not a number")
`,
      out: 'read 7\nx is not a number\nread 5\n',
    },
    way: {
      code: prog`
MENU = {"tea": 20, "milk": 30}


def price(item):
    return MENU[item]           # KeyError if it is not there


def bill(item):
    p = price(item)
    print("bill ready")
    return p + 5


for item in ["tea", "cake"]:
    try:
        print(bill(item))
    except KeyError:
        print("no bill")
`,
      out: 'bill ready\n25\nno bill\n',
    },
    refuse: {
      code: prog`
balance = 100


def take(n):
    global balance
    if n > balance:
        raise ValueError(f"can't take {n}, only {balance} left")
    balance -= n


for n in [30, 90]:
    try:
        take(n)
    except ValueError as e:
        print(e)
    print(balance, "left")
`,
      out: "70 left\ncan't take 90, only 70 left\n70 left\n",
    },
    quiet: {
      code: prog`
def average(marks):
    if not marks:
        return None
    return sum(marks) // len(marks)


for marks in [[80, 90], []]:
    a = average(marks)
    if a is None:
        print("no marks")
    else:
        print(a)
`,
      out: '85\nno marks\n',
    },
  },
  breaks: {
    catch: {
      code: prog`
total = 0
count = 0
for word in ["7", "x", "5"]:
    total += int(word)
    count += 1
print(total, "from", count, "numbers")
`,
      kind: 'runtime',
      line: 4,
      shows: `Traceback (most recent call last):
  File "main.py", line 4, in <module>
    total += int(word)
             ^^^^^^^^^
ValueError: invalid literal for int() with base 10: 'x'`,
      match: 'ValueError: invalid literal',
      why: 'int can’t make a number from x, and nobody catches the error. So the whole program ends, and 5 is never read.',
      fix: prog`
total = 0
count = 0
for word in ["7", "x", "5"]:
    try:
        total += int(word)
        count += 1
    except ValueError:
        pass                    # not a number: leave it out
print(total, "from", count, "numbers")
`,
      out: '12 from 2 numbers\n',
    },
    way: {
      code: prog`
MENU = {"tea": 20, "milk": 30}


def bill(item):
    return MENU[item] + 5


try:
    print(bill("cake"))
except ValueError:
    print("no bill")
print("bye")
`,
      kind: 'runtime',
      line: 10,
      shows: `Traceback (most recent call last):
  File "main.py", line 9, in <module>
    print(bill("cake"))
          ^^^^^^^^^^^^
  File "main.py", line 5, in bill
    return MENU[item] + 5
           ~~~~^^^^^^
KeyError: 'cake'`,
      match: "KeyError: 'cake'",
      why: 'A missing key is a KeyError. This except waits for a ValueError, so the error goes past it and out of the program.',
      fix: prog`
MENU = {"tea": 20, "milk": 30}


def bill(item):
    return MENU[item] + 5


try:
    print(bill("cake"))
except KeyError:
    print("no bill")
print("bye")
`,
      out: 'no bill\nbye\n',
    },
    refuse: {
      code: prog`
balance = 100


def take(n):
    global balance
    balance -= n
    if balance < 0:
        raise ValueError("refused")


try:
    take(120)
except ValueError as e:
    print(e)
print(balance, "left")
`,
      kind: 'wrong',
      line: [6, 7],
      shows: 'refused\n-20 left\n',
      why: 'It refuses, but the money is already gone. Raising an error does not undo the lines before it.',
      fix: prog`
balance = 100


def take(n):
    global balance
    if n > balance:
        raise ValueError("refused")
    balance -= n


try:
    take(120)
except ValueError as e:
    print(e)
print(balance, "left")
`,
      out: 'refused\n100 left\n',
    },
    quiet: {
      code: prog`
marks = [80, 90]
total = 0
for i in range(1, 3):
    try:
        total += marks[i]
    except Exception:
        pass
print(total // len(marks))
`,
      kind: 'wrong',
      line: [3, 6, 7],
      shows: '45\n',
      why: 'The loop starts at 1 and runs past the end. That bug raises an IndexError, and `except Exception: pass` throws it away.',
      fix: prog`
marks = [80, 90]
total = 0
for i in range(0, 2):
    total += marks[i]
print(total // len(marks))
`,
      out: '85\n',
    },
  },
  arrange: {
    try: {
      before: 'for word in ["7", "x"]:',
      lines: [
        '    try:',
        '        n = {{int(word)|word|int("word")}}',
        '    except {{ValueError|KeyError}}:',
        '        n = -1',
        '    print(n)',
      ],
      out: '7\n-1\n',
    },
    take: {
      before: prog`
balance = 100


def take(n):
    global balance`,
      lines: [
        '    if {{n > balance|n >= balance|balance > n}}:',
        '        {{raise|return}} ValueError("refused")',
        '    balance -= n',
        '    return balance',
      ],
      after: prog`


for n in [100, 1]:
    try:
        print(take(n), "left")
    except ValueError as e:
        print(e)
`,
      out: '0 left\nrefused\n',
    },
  },
  makes: {
    sum: {
      idiom: 'Keep the `try` short: only the call that may fail.',
      starter: prog`
input()
words = input().split()
total = 0
bad = 0
for word in words:
    # a number goes into total, anything else is counted in bad
    bad += 1
print(total, bad)
`,
    },
    order: {
      idiom: 'Only main has a `try`. price and total stay free of it.',
      starter: prog`
MENU = {"tea": 20, "milk": 30}


def price(item):
    return MENU[item]           # KeyError if it is not there


def total(items):
    result = 0
    for item in items:
        result += price(item)
    return result


input()
items = input().split()
# what if an item is not on the menu?
print(total(items))
`,
    },
    withdraw: {
      idiom: '`if not 0 < n <= balance:` says both reasons in one line.',
      starter: prog`
balance = 100


def take(n):
    global balance
    # refuse first: raise ValueError("refused")
    balance -= n
    return balance


input()
for n in map(int, input().split()):
    try:
        print(take(n))
    except ValueError as e:
        print(e)
`,
    },
    average: {
      idiom: 'Collect the numbers in a list; `sum` and `len` do the rest.',
      starter: prog`
input()
words = input().split()
total = 0
count = 0
skipped = 0
for word in words:
    # which words count, and which are skipped?
    total += len(word)
print(total, skipped)
`,
    },
  },
}
export default pack
