import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    'last-empty': {
      starter: prog`
# This part reads customers.
customers = [int(word) for word in input().split()]

# your code here
`,
      idiom: 'A loop makes no room of its own in Python, but a name set in it may never exist.',
    },
    cinema: {
      starter: prog`
inside = 0


def enter():
    pass  # your code here


def leave():
    pass  # your code here


# This part reads moves.
moves = [int(word) for word in input().split()]

for move in moves:
    if move == 1:
        enter()
    else:
        leave()
print(inside)
`,
      idiom: 'Two functions that share data are the start of a class: the counter and its functions in one place.',
    },
    'best-week': {
      starter: prog`
# This part reads weeks and km.
weeks = int(input())
km = [int(word) for word in input().split()]

# your code here
`,
      idiom: 'A slice takes a week in one piece: `sum(km[week * 4 : week * 4 + 4])`.',
    },
    bell: {
      starter: prog`
def ring(now):
    return now >= 0  # your code here


# This part reads presses.
presses = [int(word) for word in input().split()]

rings = 0
for now in presses:
    if ring(now):
        rings += 1
print(rings)
`,
      idiom: 'A closure would keep `last` to itself. You meet it at the end of this stage.',
    },
  },
}
export default pack
