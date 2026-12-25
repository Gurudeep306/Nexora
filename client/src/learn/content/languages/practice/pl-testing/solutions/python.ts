import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'catch-them': prog`
def price(version, age):
    if version == 2:
        return 10 if age <= 12 or age >= 60 else 20
    if version == 3:
        return 10 if age < 12 or age > 60 else 20
    if version == 4:
        return 10 if age < 11 or age >= 60 else 20
    if version == 5:
        return 10 if age < 12 or age >= 59 else 20
    return 10 if age < 12 or age >= 60 else 20


version = int(input())

# each test: an age, and the price it should be
tests = [
    (5, 10), (30, 20), (75, 10),
    (11, 10), (12, 20), (59, 20), (60, 10),
]

caught = False
for age, want in tests:
    if price(version, age) != want:
        caught = True
print("caught" if caught else "all tests pass")
`,
  close: prog`
numbers = [float(word) for word in input().split()]
for i in range(0, len(numbers), 2):
    want = numbers[i]
    got = numbers[i + 1]
    apart = want - got
    if apart < 0:
        apart = -apart
    print("ok" if apart < 0.01 else "FAIL")
`,
  'should-fail': prog`
import sys


def share(sweets, children):
    if children == 0:
        raise ValueError("no children")
    return sweets // children


for line in sys.stdin:
    a, b, want = line.split()
    sweets = int(a)
    children = int(b)
    try:
        each = share(sweets, children)
        passed = want == str(each)
    except ValueError:
        passed = want == "error"
    print("ok" if passed else "FAIL")
`,
  culprit: prog`
n, secret = map(int, input().split())
asked = 0


# This part plays the test. The culprit is secret: use only works().
def works(i):
    global asked
    asked += 1
    return i < secret


first = 1
last = n
while first < last:
    middle = (first + last) // 2
    if works(middle):
        first = middle + 1
    else:
        last = middle
culprit = first

print("too many tests" if asked > 10 else culprit)
`,
}
export default solutions
