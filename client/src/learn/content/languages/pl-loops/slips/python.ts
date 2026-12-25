import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* The known mistakes of each make, one program each. Only the checker reads this file. */
const slips: PackSlips = {
  doubling: {
    'one-more': prog`
goal = int(input())

money = 1
days = 0
while money <= goal:
    money *= 2
    days += 1
print(days)
`,
    'prints-money': prog`
goal = int(input())

money = 1
days = 0
while money < goal:
    money *= 2
    days += 1
print(money)
`,
    'no-update': prog`
goal = int(input())

money = 1
days = 0
while money < goal:
    days += 1
print(days)
`,
  },
  table: {
    'stops-early': prog`
n = int(input())

for i in range(1, 5):
    print(n * i)
`,
    'from-zero': prog`
n = int(input())

for i in range(0, 5):
    print(n * i)
`,
    'six-lines': prog`
n = int(input())

for i in range(0, 6):
    print(n * i)
`,
  },
  above: {
    'with-30': prog`
temps = [int(w) for w in input().split()]

for t in temps:
    if t >= 30:
        print(t)
`,
    'first-only': prog`
temps = [int(w) for w in input().split()]

for t in temps:
    if t > 30:
        print(t)
        break
`,
    positions: prog`
temps = [int(w) for w in input().split()]

for i, t in enumerate(temps):
    if t > 30:
        print(i)
`,
  },
  'first-negative': {
    value: prog`
xs = [int(w) for w in input().split()]

at = 0
for x in xs:
    if x < 0:
        at = x
        break
if at != 0:
    print(at)
else:
    print("none")
`,
    last: prog`
xs = [int(w) for w in input().split()]

at = -1
for i, x in enumerate(xs):
    if x < 0:
        at = i
if at >= 0:
    print(at)
else:
    print("none")
`,
    'from-one': prog`
xs = [int(w) for w in input().split()]

at = -1
for i, x in enumerate(xs):
    if x < 0:
        at = i + 1
        break
if at >= 0:
    print(at)
else:
    print("none")
`,
    'none-each': prog`
xs = [int(w) for w in input().split()]

for i, x in enumerate(xs):
    if x < 0:
        print(i)
        break
    else:
        print("none")
`,
    'none-after': prog`
xs = [int(w) for w in input().split()]

for i, x in enumerate(xs):
    if x < 0:
        print(i)
        break
print("none")
`,
  },
  streak: {
    'all-days': prog`
days = [int(w) for w in input().split()]

now = 0
for d in days:
    if d == 1:
        now += 1
print(now)
`,
    'last-one': prog`
days = [int(w) for w in input().split()]

now = 0
for d in days:
    if d == 1:
        now += 1
    else:
        now = 0
print(now)
`,
  },
}
export default slips
