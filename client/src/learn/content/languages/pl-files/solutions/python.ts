import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  save: prog`
input()
words = input().split()

with open("list.txt", "w") as f:
    for word in words:
        f.write(word + "\n")

with open("list.txt") as f:
    for number, line in enumerate(f, 1):
        print(number, line.strip())
`,
  total: prog`
import sys

with open("prices.txt", "w") as f:
    f.write(sys.stdin.read())

items = 0
total = 0
with open("prices.txt") as f:
    for line in f:
        line = line.strip()
        if line == "":
            continue
        items += 1
        total += int(line.split()[1])
print(items, total)
`,
  sum: prog`
import sys

with open("marks.txt", "w") as f:
    f.write(sys.stdin.read())


def close(f):
    f.close()
    print("closed")


def total_of(f):
    total = 0
    for line in f:
        total += int(line)      # ValueError if it is no number
    return total


f = open("marks.txt")
try:
    print(total_of(f))
except ValueError:
    print("bad line")
finally:
    close(f)
`,
  best: prog`
import os

old = input()                   # "none", or what best.txt holds
score = int(input())
if old == "none":
    if os.path.exists("best.txt"):
        os.remove("best.txt")
else:
    with open("best.txt", "w") as f:
        f.write(old + "\n")

try:
    with open("best.txt") as f:
        best = int(f.read())
except FileNotFoundError:
    best = -1                   # lower than any score
if score > best:
    with open("best.txt", "w") as f:
        f.write(str(score) + "\n")

print(open("best.txt").read() if os.path.exists("best.txt") else "no file\n", end="")
`,
}
export default solutions
