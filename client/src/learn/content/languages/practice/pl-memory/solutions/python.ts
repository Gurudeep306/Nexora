import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  joined: prog`
import sys


def joined(a, b):
    fresh = [0] * (len(a) + len(b))
    for i in range(len(a)):
        fresh[i] = a[i]
    for i in range(len(b)):
        fresh[len(a) + i] = b[i]
    return fresh


# This part reads the two lists.
n, m, *numbers = [int(word) for word in sys.stdin.read().split()]
a = numbers[:n]
b = numbers[n:]

fresh = joined(a, b)
print(*a)
print(*b)
print(*fresh)
`,
  photos: prog`
boxes = [0, 0, 0]
photos = []

# This part reads one box after the other.
for word in input().split():
    box = int(word)
    boxes[box - 1] += 1
    photos.append(boxes.copy())

for photo in photos:
    print(*photo)
`,
  highest: prog`
# This part reads the log.
log = input().split()

best = []
stack = []
for word in log:
    if word == "-":
        stack.pop()
    else:
        stack.append(word)
        if len(stack) > len(best):
            best = stack.copy()
print(*best)
`,
  named: prog`
import sys

holds = {}  # name -> number of its block

made = 0
# This part reads line by line: x is the name to change, y is new, none or a name.
for line in sys.stdin:
    x, y = line.split()
    if y == "new":
        made += 1
        holds[x] = made
    elif y == "none":
        holds[x] = 0
    else:
        holds[x] = holds[y]

alive = set(holds.values()) - {0}
print(len(alive))
`,
}
export default solutions
