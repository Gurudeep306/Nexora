import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'last-empty': prog`
# This part reads customers.
customers = [int(word) for word in input().split()]

hour = 0
last = 0
for count in customers:
    hour += 1
    if count == 0:
        last = hour
print(last)
`,
  cinema: prog`
inside = 0


def enter():
    global inside
    inside += 1


def leave():
    global inside
    inside -= 1


# This part reads moves.
moves = [int(word) for word in input().split()]

for move in moves:
    if move == 1:
        enter()
    else:
        leave()
print(inside)
`,
  'best-week': prog`
# This part reads weeks and km.
weeks = int(input())
km = [int(word) for word in input().split()]

best = 0
most = -1
for week in range(weeks):
    sum = 0
    for day in range(4):
        sum += km[week * 4 + day]
    if sum > most:
        most = sum
        best = week + 1
print(best, most)
`,
  bell: prog`
last = -5


def ring(now):
    global last
    if now - last < 5:
        return False
    last = now
    return True


# This part reads presses.
presses = [int(word) for word in input().split()]

rings = 0
for now in presses:
    if ring(now):
        rings += 1
print(rings)
`,
}
export default solutions
