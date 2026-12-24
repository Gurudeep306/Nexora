import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  again: prog`
words = input().split()

answered = False
for word in words:
    try:
        tickets = int(word)
    except ValueError:
        print("again")
    else:
        print(tickets, "tickets")
        answered = True
        break
if not answered:
    print("nobody answered")
`,
  seat: prog`
taken = [False] * 6  # taken[1] to taken[5]


def book(seat):
    if seat < 1 or seat > 5:
        raise ValueError("no such seat")
    if taken[seat]:
        raise ValueError("already taken")
    taken[seat] = True


for word in input().split():
    seat = int(word)
    try:
        book(seat)
        print("booked", seat)
    except ValueError as e:
        print(e)
`,
  clock: prog`
def minutes(text):
    before, colon, after = text.partition(":")
    if colon == "":
        raise ValueError("no colon")
    h = int(before)
    m = int(after)
    if h < 0 or h > 23 or m < 0 or m > 59:
        raise ValueError("not on the clock")
    return h * 60 + m


for word in input().split():
    try:
        print(minutes(word))
    except ValueError:
        print("no time")
`,
  group: prog`
import sys

box = 100
for line in sys.stdin:
    words = line.split()

    try:
        left = box
        for word in words:
            amount = int(word)
            if amount > left:
                raise ValueError("not enough")
            left -= amount
        box = left
        print(box)
    except ValueError:
        print("refused")
`,
}
export default solutions
