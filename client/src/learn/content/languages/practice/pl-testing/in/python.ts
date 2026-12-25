import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    'catch-them': {
      starter: prog`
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
    # your tests here
]

caught = False
for age, want in tests:
    if price(version, age) != want:
        caught = True
print("caught" if caught else "all tests pass")
`,
      idiom: 'In pytest such a table goes into `@pytest.mark.parametrize`: one test function, many cases.',
    },
    close: {
      starter: prog`
numbers = [float(word) for word in input().split()]
for i in range(0, len(numbers), 2):
    want = numbers[i]
    got = numbers[i + 1]
    print(want, got)  # your code here
`,
      idiom: '`abs(want - got)` gives the distance. In pytest you write `assert got == pytest.approx(want, abs=0.01)`.',
    },
    'should-fail': {
      starter: prog`
import sys


def share(sweets, children):
    if children == 0:
        raise ValueError("no children")
    return sweets // children


for line in sys.stdin:
    a, b, want = line.split()
    sweets = int(a)
    children = int(b)
    # your code here
    print(share(sweets, children), "wanted", want)
`,
      idiom: 'In pytest it is `with pytest.raises(ValueError):`, and below it the call that has to fail.',
    },
    culprit: {
      starter: prog`
n, secret = map(int, input().split())
asked = 0


# This part plays the test. The culprit is secret: use only works().
def works(i):
    global asked
    asked += 1
    return i < secret


culprit = n if works(1) else 1  # your code here

print("too many tests" if asked > 10 else culprit)
`,
      idiom: 'Git does this for you: `git bisect` takes you to the middle again and again, until one change is left.',
    },
  },
}
export default pack
