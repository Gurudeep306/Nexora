import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  sum: prog`
input()
words = input().split()
total = 0
bad = 0
for word in words:
    try:
        total += int(word)
    except ValueError:
        bad += 1
print(total, bad)
`,
  order: prog`
MENU = {"tea": 20, "milk": 30}


def price(item):
    return MENU[item]           # KeyError if it is not there


def total(items):
    result = 0
    for item in items:
        result += price(item)
    return result


input()
items = input().split()
try:
    print(total(items))
except KeyError:
    print("no bill")
`,
  withdraw: prog`
balance = 100


def take(n):
    global balance
    if n <= 0 or n > balance:
        raise ValueError("refused")
    balance -= n
    return balance


input()
for n in map(int, input().split()):
    try:
        print(take(n))
    except ValueError as e:
        print(e)
`,
  average: prog`
input()
words = input().split()
total = 0
count = 0
skipped = 0
for word in words:
    try:
        total += int(word)
        count += 1
    except ValueError:
        skipped += 1
if count == 0:
    print("no marks")
else:
    print(total // count, skipped)
`,
}
export default solutions
