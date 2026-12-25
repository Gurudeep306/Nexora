import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    again: {
      starter: prog`
words = input().split()

# your code here
print(int(words[0]))
`,
      idiom: 'A `for` can have its own `else`: it runs only if no `break` came. Then `answered` is not needed.',
    },
    seat: {
      starter: prog`
taken = [False] * 6  # taken[1] to taken[5]


def book(seat):
    if seat > 5:
        raise ValueError("no such seat")
    # your code here


for word in input().split():
    seat = int(word)
    try:
        book(seat)
        print("booked", seat)
    except ValueError as e:
        print(e)
`,
      idiom: '`taken[-1]` is allowed in Python: it is the last seat. Without the first check, nobody would notice.',
    },
    clock: {
      starter: prog`
def minutes(text):
    return int(text)  # your code here


for word in input().split():
    try:
        print(minutes(word))
    except ValueError:
        print("no time")
`,
      idiom: '`h, m = text.split(":")` would raise a `ValueError` by itself when the colon is missing.',
    },
    group: {
      starter: prog`
import sys

box = 100
for line in sys.stdin:
    words = line.split()

    # your code here
    box -= int(words[0])
    print(box)
`,
      idiom: 'Work on a copy, then replace: databases do the same, and call it a transaction.',
    },
  },
}
export default pack
