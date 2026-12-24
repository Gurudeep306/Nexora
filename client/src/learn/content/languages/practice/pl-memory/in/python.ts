import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    joined: {
      starter: prog`
import sys


def joined(a, b):
    return a  # your code here


# This part reads the two lists.
n, m, *numbers = [int(word) for word in sys.stdin.read().split()]
a = numbers[:n]
b = numbers[n:]

fresh = joined(a, b)
print(*a)
print(*b)
print(*fresh)
`,
      idiom: '`a + b` makes a new list with everything from both. `a += b` would change the old one.',
    },
    photos: {
      starter: prog`
boxes = [0, 0, 0]
photos = []

# This part reads one box after the other.
for word in input().split():
    box = int(word)
    boxes[box - 1] += 1
    # your code here

for photo in photos:
    print(*photo)
`,
      idiom: '`boxes.copy()`, `list(boxes)` and `boxes[:]` all make a new list. `photos.append(boxes)` keeps the same one.',
    },
    highest: {
      starter: prog`
# This part reads the log.
log = input().split()

best = []
# your code here
print(*best)
`,
      idiom: '`best = stack` would give one list two names. `stack.copy()` or `stack[:]` makes a second list.',
    },
    named: {
      starter: prog`
import sys

holds = {}  # name -> number of its block

# your code here
# This part reads line by line: x is the name to change, y is new, none or a name.
for line in sys.stdin:
    x, y = line.split()
    holds[x] = 0

alive = set()  # and here
print(len(alive))
`,
      idiom: 'Python keeps a count of names for every object, and frees it when the count is 0.',
    },
  },
}
export default pack
