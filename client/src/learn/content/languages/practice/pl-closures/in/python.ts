import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    'two-ways': {
      starter: prog`
def show_all(xs, f):
    pass  # your code here


# This part reads xs.
xs = [int(word) for word in input().split()]

show_all(xs, lambda n: n * 2)
# and once more, with a function that squares
`,
      idiom: '`map(f, xs)` does it, and `[f(x) for x in xs]` is what you will meet most.',
    },
    'two-counters': {
      starter: prog`
def make_counter():
    last = 0
    def draw():
        nonlocal last
        last += 1
        return last
    return draw


# This part reads people.
people = [int(word) for word in input().split()]

one = make_counter()
for person in people:
    # everybody asks the same counter
    print(one())
`,
      idiom: '`itertools.count(1)` is such a counter, ready to use: `next(one)` gives the next number.',
    },
    'first-above': {
      starter: prog`
def find_first(xs, test):
    # your code here
    print("none")


# This part reads limit and xs.
limit = int(input())
xs = [int(word) for word in input().split()]

find_first(xs, lambda x: True)  # not always
`,
      idiom: 'Often written in one line: `next((x for x in xs if x > limit), "none")`.',
    },
    recipe: {
      starter: prog`
# This part reads x and steps.
x = int(input())
steps = [int(word) for word in input().split()]

recipe = []
# your code here
print(x)
`,
      idiom: 'A dictionary makes it a look-up: `{1: add_three, 2: twice, 3: square}[step]`.',
    },
  },
}
export default pack
