import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'clock-on': prog`
def move_on(hour, minute, passed):
    minute += passed
    if minute >= 60:
        minute -= 60
        hour = (hour + 1) % 24
    return hour, minute


# This part reads hour, minute and passed.
hour, minute, passed = map(int, input().split())

hour, minute = move_on(hour, minute, passed)
print(hour, minute)
`,
  'back-of-queue': prog`
def next_turn(queue):
    first = queue[0]
    for i in range(1, len(queue)):
        queue[i - 1] = queue[i]
    queue[len(queue) - 1] = first


# This part reads queue.
queue = [int(word) for word in input().split()]

next_turn(queue)
print(*queue)
`,
  pour: prog`
def pour(first, second, room):
    amount = room - second
    if first < amount:
        amount = first
    return first - amount, second + amount


# This part reads first, second and room.
first, second, room = map(int, input().split())

first, second = pour(first, second, room)
print(first, second)
`,
  'in-place': prog`
def in_place(row):
    own = sorted(row)
    count = 0
    for i in range(len(row)):
        if own[i] == row[i]:
            count += 1
    return count


# This part reads row.
row = [int(word) for word in input().split()]

print(in_place(row))
print(*row)
`,
}
export default solutions
