import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    'clock-on': {
      starter: prog`
def move_on(hour, minute, passed):
    # your code here
    return hour, minute


# This part reads hour, minute and passed.
hour, minute, passed = map(int, input().split())

hour, minute = move_on(hour, minute, passed)
print(hour, minute)
`,
      idiom: "A function can't change the caller's numbers in Python. It hands back new ones.",
    },
    'back-of-queue': {
      starter: prog`
def next_turn(queue):
    pass  # your code here


# This part reads queue.
queue = [int(word) for word in input().split()]

next_turn(queue)
print(*queue)
`,
      idiom: 'Shorter: `queue.append(queue.pop(0))`. But `queue = queue[1:] + …` would only make a new list.',
    },
    pour: {
      starter: prog`
def pour(first, second, room):
    # your code here
    return first, second


# This part reads first, second and room.
first, second, room = map(int, input().split())

first, second = pour(first, second, room)
print(first, second)
`,
      idiom: '`amount = min(first, room - second)` finds the smaller one in a single line.',
    },
    'in-place': {
      starter: prog`
def in_place(row):
    row.sort()  # this sorts the caller's own row
    return 0  # your code here


# This part reads row.
row = [int(word) for word in input().split()]

print(in_place(row))
print(*row)
`,
      idiom: '`sorted(row)` makes a new list, `row.sort()` changes the one you have.',
    },
  },
}
export default pack
