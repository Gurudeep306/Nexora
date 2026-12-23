import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const read = prog`
month, count = input().split()
good = []
for number in range(1, int(count) + 1):
    name, text = input().split()
    try:
        amount = int(text)
        good.append(f"{name} {amount}")
    except ValueError:
        print(f"Line {number}: not a number")
print("Good lines:", len(good))
`
const check = swap(
  read,
  ['month, count =', `def to_amount(text):
    try:
        amount = int(text)
    except ValueError:
        raise ValueError("not a number")
    if amount <= 0:
        raise ValueError("not above 0")
    return amount


month, count =`],
  ['amount = int(text)\n        good', 'amount = to_amount(text)\n        good'],
  ['except ValueError:\n        print(f"Line {number}: not a number")', 'except ValueError as reason:\n        print(f"Line {number}: {reason}")'],
)
const save = check + `
with open(f"{month}.txt", "w") as f:
    for line in good:
        f.write(line + "\\n")

lines = 0
total = 0
with open(f"{month}.txt") as f:
    for line in f:
        lines += 1
        total += int(line.split()[1])
print(f"{month}.txt: lines {lines}, sum {total}")
`
const find =
  swap(save, ['month, count =', `def most(month):
    best_name, best = "nobody", 0
    with open(f"{month}.txt") as f:
        for line in f:
            name, amount = line.split()
            if int(amount) > best:
                best_name, best = name, int(amount)
    return f"most from {best_name}, {best}"


month, count =`]) + `
wanted = input()
try:
    print(f"{wanted}: {most(wanted)}")
except FileNotFoundError:
    print(f"{wanted}: no file")
`

const solutions: PackSolutions = {
  read,
  check,
  save,
  find,
  second: prog`
marks = [int(w) for w in input().split()]

best = 0
second = 0
for mark in marks:
    if mark > best:
        second = best
        best = mark
    elif mark < best and mark > second:
        second = mark
print(second)
`,
  warmest: prog`
import sys

with open("room.txt", "w") as f:
    f.write(sys.stdin.read())

readings = []
errors = 0
with open("room.txt") as f:
    for line in f:
        line = line.strip()
        if line == "":
            continue
        try:
            readings.append(int(line))
        except ValueError:
            errors += 1
if readings:
    print(max(readings), errors)
else:
    print("no readings")
`,
}
export default solutions
