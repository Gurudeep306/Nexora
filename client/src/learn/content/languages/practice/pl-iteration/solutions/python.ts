import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  better: prog`
# This part reads the old marks and the new ones.
input()
old_marks = [int(word) for word in input().split()]
new_marks = [int(word) for word in input().split()]

count = 0
gained = 0
for old, new in zip(old_marks, new_marks):
    if new > old:
        count += 1
        gained += new - old
print(count, gained)
`,
  bicycle: prog`
# This part reads price and money, day by day.
price = int(input())
money = [int(word) for word in input().split()]

saved = 0
day = 0
for number, coins in enumerate(money, 1):
    saved += coins
    if saved >= price:
        day = number
        break
print(day if day > 0 else "not yet")
`,
  'short-name': prog`
# This part reads the line name.
name = input()

letters = [word[0] for word in name.split() if word[0].isupper()]
print("".join(letters))
`,
  'empty-shop': prog`
# This part reads the visits: a list of pairs.
visits = []
for _ in range(int(input())):
    begin, end = map(int, input().split())
    visits.append((begin, end))

visits.sort()
empty = 0
latest = visits[0][1]
for begin, end in visits:
    if begin > latest:
        empty += begin - latest
    latest = max(latest, end)
print(empty)
`,
}
export default solutions
