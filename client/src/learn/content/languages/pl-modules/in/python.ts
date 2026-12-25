import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Modules in Python. Outputs and messages are recorded from real runs. */
const PRICES = prog`
def tax(amount):
    return amount * 5 // 100

def total(price, quantity):
    amount = price * quantity
    return amount + tax(amount)
`

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-mod-split': {
      code: prog`
# main.py, all in one file     @start
def total(price, n):
  amount = price * n
  return amount + tax(amount)
def tax(amount):
  return amount * 5 // 100
def show(amount):
  print("to pay:", amount)

amount = total({=price}, 3)
show(amount)
@@ total
# main.py
from prices import total       # @join
from report import show
amount = total({=price}, 3)    # @call
show(amount)                   # @print

# prices.py
def total(price, n):           # @total
  amount = price * n
  return amount + tax(amount)  # @add
def tax(amount):               # @tax
  return amount * 5 // 100     # @later

# report.py
def show(amount):              # @show
  print("to pay:", amount)
`,
      words: { main: 'main.py', prices: 'prices.py', report: 'report.py', start: 'main' },
    },
    'pl-mod-door': {
      code: prog`
# prices.py                 @start
def _tax(amount):         # @inner
  return amount * 5 // 100
def total(amount):
  return amount + _tax(amount)

# main.py
from prices import total  # @open
print(total({=price}))    # @back
from prices import _tax   # @closed
@@ free
# prices.py
def _vat(amount):  # @free
  return amount * 5 // 100
def total(amount):
  return amount + _vat(amount)

# main.py
from prices import total
print(total({=price}))
`,
      words: { main: 'main.py', prices: 'prices.py', start: 'main', tax: '_tax', newTax: '_vat' },
    },
    'pl-mod-build': {
      code: prog`
# main.py
from report import show   # @start
from prices import total  # @again
show(total(40, 3))        # @go

# report.py
from prices import total  # @report
def show(amount): ...     # @keep2

# prices.py
print("prices ready")     # @prices
def total(price, n): ...  # @keep
`,
      words: { main: 'main.py', prices: 'prices.py', report: 'report.py' },
    },
    'pl-mod-circle': {
      code: prog`
# main.py
from cart import pay      # @start

# cart.py
from offers import offer  # @there
def price(): return 200
def pay():
  return price() - offer()
@@ back
# offers.py
from cart import price   # @back,stuck
def offer(): return price() // 10

# cart.py
def price(): return 200  # @look
@@ move
# prices.py
def price(): return 200  # @move,done

# cart.py
from offers import offer
from prices import price
def pay():
  return price() - offer()

# offers.py
from prices import price
def offer(): return price() // 10
`,
      words: { main: 'main.py', cart: 'cart.py', offers: 'offers.py', prices: 'prices.py', stuck: 'cart.py is only half loaded, so price is not there yet: ImportError.' },
    },
  },
  syntax: {
    import: [
      ['from', 'which file to look in'],
      ' ',
      ['prices', 'the file prices.py, without its ending'],
      ' ',
      ['import', 'run that file, then take names from it'],
      ' ',
      ['total', 'the name you want to use here'],
      '\n\n',
      ['total(40, 3)', 'used as if it were written in this file'],
    ],
    public: [
      ['def total(amount):', 'no underscore: everyone may use it'],
      '\n    return amount + _tax(amount)\n\n',
      ['def _tax(amount):', 'one underscore: please leave this to the module'],
      '\n    return amount * 5 // 100',
    ],
    tie: [
      'def main():\n    print(total(40, 3))\n\nif ',
      ['__name__', 'the file’s own name, set by Python'],
      ' == ',
      ['"__main__"', 'the name of the file you started'],
      ':\n    ',
      ['main()', 'runs when started, not when imported'],
    ],
    folder: [
      'from ',
      ['shop', 'a folder: Python calls it a package'],
      ['.', 'go into it'],
      ['prices', 'the file prices.py in that folder'],
      ' import ',
      ['total', 'the name from that file'],
    ],
  },
  bridge: {
    import: {
      code: 'from prices import total\nimport math\n\nprint(total(40, 3))',
      rows: {
        one: { code: 'from prices import total', look: 'from import' },
        ready: { code: 'import math', look: 'import name' },
        call: { code: 'total(40, 3)', look: 'total()' },
        unused: { code: 'nothing is said', look: 'quiet' },
      },
    },
    public: {
      code: 'def total(amount):\n    return amount + _tax(amount)\n\ndef _tax(amount):\n    return amount * 5 // 100',
      rows: {
        open: { code: 'def total(…)', look: 'def' },
        closed: { code: 'def _tax(…)', look: '_', note: 'Only a polite request: nothing stops anyone.' },
        nothing: { code: 'open', look: 'open' },
        breach: { code: 'it works', look: 'works' },
      },
    },
    build: {
      code: 'python3 main.py',
      rows: {
        run: { code: 'python3 main.py', look: 'python3' },
        unit: { code: 'nothing to build', look: 'none' },
        late: { code: 'when that line runs', look: 'run', note: 'A line that rarely runs can hide a mistake for months.' },
      },
    },
    outside: {
      code: '# pyproject.toml\n[project]\nname = "shop"\ndependencies = ["requests"]',
      rows: {
        list: { code: 'pyproject.toml', look: 'pyproject', note: 'Older projects use `requirements.txt`.' },
        get: { code: 'pip install requests', look: 'pip' },
        shelf: { code: 'PyPI', look: 'pypi' },
        tests: { code: 'tests/', look: 'tests/' },
      },
    },
  },
  labs: {
    ready: {
      code: prog`
from math import hypot      # a ready-made module

far = hypot(3, 4)
print("distance", far)
`,
      out: 'distance 5.0\n',
    },
    ids: {
      code: prog`
# ---- the module: one counter, one function ----
_last = 0

def next_id():
    global _last
    _last += 1
    return _last

# ---- main ----
print("order", next_id())
print("user", next_id())
print("order", next_id())
`,
      out: 'order 1\nuser 2\norder 3\n',
    },
    before: {
      code: prog`
def main():
    print("main starts")

print("ready")

if __name__ == "__main__":
    main()
`,
      out: 'ready\nmain starts\n',
      ask: { why: 'Python runs the file from the top. `def` only makes main; the `print` below it runs at once, and main is called last.' },
    },
    users: {
      code: prog`
uses = [
    ("main", "cart"),
    ("cart", "offers"),
    ("cart", "prices"),
    ("offers", "prices"),
]
changed = "prices"
for user, used in uses:
    if used == changed:
        print(user)
`,
      out: 'cart\noffers\n',
    },
  },
  breaks: {
    missing: {
      code: prog`
far = hypot(3, 4)
print("distance", far)
`,
      line: 1,
      kind: 'runtime',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 1, in <module>\n    far = hypot(3, 4)\n          ^^^^^\nNameError: name \'hypot\' is not defined\n',
      match: "NameError: name 'hypot' is not defined",
      why: 'hypot exists, but not in this file. Python looks only at names made or imported here.',
      fix: prog`
from math import hypot

far = hypot(3, 4)
print("distance", far)
`,
      out: 'distance 5.0\n',
    },
  },
  projects: {
    shop: {
      files: [
        {
          name: 'main.py',
          code: prog`
from prices import total

print("to pay:", total(40, 3))
`,
        },
        { name: 'prices.py', code: PRICES },
      ],
      run: [{ cmd: 'python3 main.py', out: 'to pay: 126\n' }],
    },
    closed: {
      files: [
        {
          name: 'main.py',
          code: prog`
from prices import _tax

print(_tax(200))
`,
        },
        {
          name: 'prices.py',
          code: prog`
def _tax(amount):
    return amount * 5 // 100

def total(amount):
    return amount + _tax(amount)
`,
        },
      ],
      run: [{ cmd: 'python3 main.py', out: '10\n' }],
    },
    twice: {
      files: [
        {
          name: 'main.py',
          code: prog`
from report import show
from prices import total

print("one:", total(40, 1))
show(40, 3)
`,
        },
        {
          name: 'report.py',
          code: prog`
from prices import total

def show(price, quantity):
    print("all:", total(price, quantity))
`,
        },
        { name: 'prices.py', code: `print("prices ready")\n\n${PRICES}` },
      ],
      run: [{ cmd: 'python3 main.py', out: 'prices ready\none: 42\nall: 126\n' }],
    },
    circle: {
      files: [
        { name: 'main.py', code: 'from cart import pay\n\nprint(pay())\n' },
        {
          name: 'cart.py',
          code: prog`
from offers import offer

def price():
    return 200

def pay():
    return price() - offer()
`,
        },
        {
          name: 'offers.py',
          code: prog`
from cart import price

def offer():
    return price() // 10
`,
        },
      ],
      run: [{ cmd: 'python3 main.py', fails: true, out: 'Traceback (most recent call last):\n…\nImportError: cannot import name \'price\' from …\n' }],
    },
    folders: {
      files: [
        { name: 'main.py', code: 'from shop.report import show\n\nshow(40, 3)\n' },
        { name: 'shop/prices.py', code: PRICES },
        {
          name: 'shop/report.py',
          code: prog`
from shop.prices import total

def show(price, quantity):
    print("to pay:", total(price, quantity))
`,
        },
      ],
      run: [{ cmd: 'python3 main.py', out: 'to pay: 126\n' }],
    },
  },
  arrange: {
    first: {
      before: 'files = ["cart", "main", "prices"]\nused = ["cart", "prices", "prices"]',
      lines: ['for f in files:', '    found = {{False|True}}', '    for u in used:', '        if u == f:', '            found = True', '    if {{not found|found}}:', '        print(f)'],
      out: 'main\n',
    },
    rebuild: {
      before: 'times = [5, 9, 8, 7]\nbuilt = [6, 8, 4, 7]',
      lines: ['count = {{0|1}}', 'for i in range(len(times)):', '    if times[i] {{>|>=|<}} built[i]:', '        count += 1', 'print(count)'],
      out: '2\n',
    },
  },
  makes: {
    once: { starter: 'names = input().split()\n\n# your code here\n', idiom: 'A `set` answers `in` at once, however many names it holds. A list looks at them one by one.' },
    pairs: { starter: 'words = input().split()\npairs = [(words[i], words[i + 1]) for i in range(0, len(words), 2)]\n\n# your code here\n', idiom: '`any(…)` with a generator reads like the question itself, and stops at the first yes.' },
    bulk: { starter: '# ---- prices ----\ndef total(price, quantity):\n    return 0    # your code here\n\n# ---- main ----\nprice, quantity = [int(w) for w in input().split()]\nprint(total(price, quantity))\n', idiom: 'Both parts become files, and main says `from prices import total`.' },
    wallet: { starter: '# ---- the module ----\n_balance = 100\n\ndef take(amount):\n    global _balance\n    return _balance    # your code here\n\n# ---- main ----\nfor word in input().split():\n    print(take(int(word)))\n', idiom: 'Python programmers often raise an exception instead of handing back a special number such as -1.' },
  },
  questions: {
    'md-names-default': { explain: 'Python has no closed names. A leading `_` asks others to stay away, and nothing stops them.' },
    'md-build-late': { answer: 1, miss: ['Python does not check names before it runs.', '', 'main starts well. The wrong line is not reached yet.', 'On a Sunday the line runs, and the name is looked up.'], explain: 'A name is looked up when its line runs, not before. That is why a line that rarely runs needs a test.' },
    'md-build-once': { explain: 'The first import runs the file. After that the module is kept, and every later import gets the kept one.' },
    'md-build-link': { code: 'ModuleNotFoundError: No module named \'prices\'', explain: 'Python looked beside the file you started, and then among the installed packages. There was no prices.py in either.' },
    'md-lay-list': { options: ['pyproject.toml', 'main.py', 'README.md', '.gitignore'], explain: 'pyproject.toml lists them under dependencies. Older projects have requirements.txt.' },
  },
}
export default pack
