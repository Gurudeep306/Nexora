import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    lock: {
      starter: prog`
# ---- the module ----
_code = 4711
_tries = 0  # wrong ones in a row


def attempt(number):
    global _tries
    _tries += 1
    return "open" if number == _code else "wrong"  # your code here


# ---- main ----
for word in input().split():
    print(attempt(int(word)))
`,
      idiom: 'The `_` in front only asks others to keep out. Python does not stop them.',
    },
    clash: {
      starter: prog`
owner = {}  # name -> the module that had it first
clash = set()

# This part reads one word after the other, and cuts it at the dot.
for word in input().split():
    module, name = word.split(".")
    # your code here
    owner[name] = module

for name in owner:
    if name in clash:
        print(name)
if not clash:
    print("no clash")
`,
      idiom: '`from cart import *` invites such a clash: the later `add` replaces the first one without a word.',
    },
    newer: {
      starter: prog`
# below 0 if a is older, above 0 if a is newer, 0 if they are the same
def compare(a, b):
    return int(a[0]) - int(b[0])  # your code here


a, b = input().split()
result = compare(a, b)
if result == 0:
    print("same")
else:
    print(a if result > 0 else b)
`,
      idiom: 'Two lists of numbers compare in just this way by themselves: `[1, 10, 0] > [1, 9, 3]`.',
    },
    'load-order': {
      starter: prog`
import sys

needs = {}
loaded = set()


def load(name):
    print(name, "needs", needs.get(name, []))  # your code here


# This part reads the lines.
first = None
for line in sys.stdin:
    name, *others = line.split()
    if first is None:
        first = name
    needs[name] = others
load(first)
`,
      idiom: 'Python keeps such a list too: `sys.modules` holds everything that is loaded. A second `import` only looks there.',
    },
  },
}
export default pack
