import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  lock: prog`
# ---- the module ----
_code = 4711
_tries = 0  # wrong ones in a row


def attempt(number):
    global _tries
    if _tries == 3:
        return "locked"
    if number == _code:
        _tries = 0
        return "open"
    _tries += 1
    return "wrong"


# ---- main ----
for word in input().split():
    print(attempt(int(word)))
`,
  clash: prog`
owner = {}  # name -> the module that had it first
clash = set()

# This part reads one word after the other, and cuts it at the dot.
for word in input().split():
    module, name = word.split(".")
    if name not in owner:
        owner[name] = module
    elif owner[name] != module:
        clash.add(name)

for name in owner:
    if name in clash:
        print(name)
if not clash:
    print("no clash")
`,
  newer: prog`
# below 0 if a is older, above 0 if a is newer, 0 if they are the same
def compare(a, b):
    x = [int(part) for part in a.split(".")]
    y = [int(part) for part in b.split(".")]
    for i in range(3):
        if x[i] != y[i]:
            return x[i] - y[i]
    return 0


a, b = input().split()
result = compare(a, b)
if result == 0:
    print("same")
else:
    print(a if result > 0 else b)
`,
  'load-order': prog`
import sys

needs = {}
loaded = set()


def load(name):
    if name in loaded:
        return
    for other in needs.get(name, []):
        load(other)
    print(name)
    loaded.add(name)


# This part reads the lines.
first = None
for line in sys.stdin:
    name, *others = line.split()
    if first is None:
        first = name
    needs[name] = others
load(first)
`,
}
export default solutions
