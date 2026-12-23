import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  total: prog`
import sys


def total(expenses):
    return sum(amount for _, amount in expenses)


expenses = []
for line in sys.stdin:
    command = line.split()
    category, amount = command[1], int(command[2])
    expenses.append((category, amount))
print("total", total(expenses))
`,
  refuse: prog`
import sys


def total(expenses):
    return sum(amount for _, amount in expenses)


expenses = []
for line in sys.stdin:
    command = line.split()
    category, amount = command[1], int(command[2])
    if amount < 1:
        print("refused", amount)
        continue
    expenses.append((category, amount))
print("total", total(expenses))
`,
  undo: prog`
import sys


def total(expenses):
    return sum(amount for _, amount in expenses)


expenses = []
for line in sys.stdin:
    command = line.split()
    if command[0] == "undo":
        if expenses:
            expenses.pop()
        continue
    category, amount = command[1], int(command[2])
    if amount < 1:
        print("refused", amount)
        continue
    expenses.append((category, amount))
print("total", total(expenses))
`,
  groups: prog`
import sys


def total(expenses):
    return sum(amount for _, amount in expenses)


def by_category(expenses):
    sums = {}
    for category, amount in expenses:
        sums[category] = sums.get(category, 0) + amount
    return sums


def report(expenses):
    sums = by_category(expenses)
    for category in sums:
        print(category, sums[category])
    print("total", total(expenses))


expenses = []
for line in sys.stdin:
    command = line.split()
    if command[0] == "undo":
        if expenses:
            expenses.pop()
        continue
    category, amount = command[1], int(command[2])
    if amount < 1:
        print("refused", amount)
        continue
    expenses.append((category, amount))
report(expenses)
`,
  order: prog`
import sys


def total(expenses):
    return sum(amount for _, amount in expenses)


def by_category(expenses):
    sums = {}
    for category, amount in expenses:
        sums[category] = sums.get(category, 0) + amount
    return sums


def report(expenses):
    sums = by_category(expenses)
    for category in sorted(sums, key=sums.get, reverse=True):
        print(category, sums[category])
    print("total", total(expenses))


expenses = []
for line in sys.stdin:
    command = line.split()
    if command[0] == "undo":
        if expenses:
            expenses.pop()
        continue
    category, amount = command[1], int(command[2])
    if amount < 1:
        print("refused", amount)
        continue
    expenses.append((category, amount))
report(expenses)
`,
  limits: prog`
import sys


def total(expenses):
    return sum(amount for _, amount in expenses)


def by_category(expenses):
    sums = {}
    for category, amount in expenses:
        sums[category] = sums.get(category, 0) + amount
    return sums


def report(expenses, limits):
    sums = by_category(expenses)
    for category in sorted(sums, key=sums.get, reverse=True):
        line = f"{category} {sums[category]}"
        over = sums[category] - limits.get(category, sums[category])
        if over > 0:
            line += f" over by {over}"
        print(line)
    print("total", total(expenses))


expenses = []
limits = {}
for line in sys.stdin:
    command = line.split()
    if command[0] == "undo":
        if expenses:
            expenses.pop()
        continue
    if command[0] == "limit":
        limits[command[1]] = int(command[2])
        continue
    category, amount = command[1], int(command[2])
    if amount < 1:
        print("refused", amount)
        continue
    expenses.append((category, amount))
report(expenses, limits)
`,
  count: prog`
import sys


lines = sys.stdin.read().splitlines()
words = 0
for line in lines:
    words += len(line.split())

print("lines", len(lines))
print("words", words)
`,
  clean: prog`
import sys


def clean(word):
    return "".join(c for c in word.lower() if "a" <= c <= "z")


def words_of(line):
    cleaned = [clean(word) for word in line.split()]
    return [word for word in cleaned if word]


lines = sys.stdin.read().splitlines()
counts = {}
for line in lines:
    for word in words_of(line):
        counts[word] = counts.get(word, 0) + 1

print("lines", len(lines))
print("words", sum(counts.values()))
print("different", len(counts))
`,
  top: prog`
import sys


def clean(word):
    return "".join(c for c in word.lower() if "a" <= c <= "z")


def words_of(line):
    cleaned = [clean(word) for word in line.split()]
    return [word for word in cleaned if word]


def most_used(counts):
    ranked = sorted(counts, key=lambda word: (-counts[word], word))
    return ranked[:TOP]


TOP = 3
lines = sys.stdin.read().splitlines()
counts = {}
for line in lines:
    for word in words_of(line):
        counts[word] = counts.get(word, 0) + 1

print("lines", len(lines))
print("words", sum(counts.values()))
print("different", len(counts))
for word in most_used(counts):
    print(word, counts[word])
`,
  ignore: prog`
import sys


def clean(word):
    return "".join(c for c in word.lower() if "a" <= c <= "z")


def words_of(line):
    cleaned = [clean(word) for word in line.split()]
    return [word for word in cleaned if word]


def most_used(counts, ignored):
    names = [word for word in counts if word not in ignored]
    ranked = sorted(names, key=lambda word: (-counts[word], word))
    return ranked[:TOP]


TOP = 3
lines = sys.stdin.read().splitlines()
ignored = words_of(lines.pop(0))
counts = {}
for line in lines:
    for word in words_of(line):
        counts[word] = counts.get(word, 0) + 1

print("lines", len(lines))
print("words", sum(counts.values()))
print("different", len(counts))
for word in most_used(counts, ignored):
    print(word, counts[word])
`,
  where: prog`
import sys


def clean(word):
    return "".join(c for c in word.lower() if "a" <= c <= "z")


def words_of(line):
    cleaned = [clean(word) for word in line.split()]
    return [word for word in cleaned if word]


def most_used(counts, ignored):
    names = [word for word in counts if word not in ignored]
    ranked = sorted(names, key=lambda word: (-counts[word], word))
    return ranked[:TOP]


TOP = 3
lines = sys.stdin.read().splitlines()
ignored = words_of(lines.pop(0))
counts = {}
found_on = {}
for number, line in enumerate(lines, 1):
    for word in words_of(line):
        counts[word] = counts.get(word, 0) + 1
        found_on.setdefault(word, [])
        if number not in found_on[word]:
            found_on[word].append(number)

print("lines", len(lines))
print("words", sum(counts.values()))
print("different", len(counts))
for word in most_used(counts, ignored):
    print(f"{word} {counts[word]}:", *found_on[word])
`,
  lengths: prog`
import sys


def clean(word):
    return "".join(c for c in word.lower() if "a" <= c <= "z")


def words_of(line):
    cleaned = [clean(word) for word in line.split()]
    return [word for word in cleaned if word]


def most_used(counts, ignored):
    names = [word for word in counts if word not in ignored]
    ranked = sorted(names, key=lambda word: (-counts[word], word))
    return ranked[:TOP]


TOP = 3
lines = sys.stdin.read().splitlines()
ignored = words_of(lines.pop(0))
counts = {}
found_on = {}
lengths = {}
for number, line in enumerate(lines, 1):
    for word in words_of(line):
        counts[word] = counts.get(word, 0) + 1
        found_on.setdefault(word, [])
        if number not in found_on[word]:
            found_on[word].append(number)
        lengths[len(word)] = lengths.get(len(word), 0) + 1

print("lines", len(lines))
print("words", sum(counts.values()))
print("different", len(counts))
for word in most_used(counts, ignored):
    print(f"{word} {counts[word]}:", *found_on[word])
for length in sorted(lengths):
    print(length, "#" * lengths[length])
`,
  place: prog`
import sys


def find(grid, mark):
    for r, row in enumerate(grid):
        if mark in row:
            return r, row.index(mark)


words = sys.stdin.read().split()
rows = int(words[0])
grid = words[1:rows + 1]
r, c = find(grid, "@")
print("at", r + 1, c + 1)
`,
  walk: prog`
import sys

STEPS = {"n": (-1, 0), "e": (0, 1), "s": (1, 0), "w": (0, -1)}


def find(grid, mark):
    for r, row in enumerate(grid):
        if mark in row:
            return r, row.index(mark)


def can_enter(grid, r, c):
    if r < 0 or r == len(grid) or c < 0 or c == len(grid[0]):
        return False
    return grid[r][c] != "#"


words = sys.stdin.read().split()
rows = int(words[0])
grid = words[1:rows + 1]
moves = words[rows + 1]
r, c = find(grid, "@")
for move in moves:
    down, right = STEPS[move]
    if not can_enter(grid, r + down, c + right):
        continue
    r += down
    c += right
print("at", r + 1, c + 1)
`,
  coins: prog`
import sys

STEPS = {"n": (-1, 0), "e": (0, 1), "s": (1, 0), "w": (0, -1)}


def find(grid, mark):
    for r, row in enumerate(grid):
        if mark in row:
            return r, row.index(mark)


def can_enter(grid, r, c):
    if r < 0 or r == len(grid) or c < 0 or c == len(grid[0]):
        return False
    return grid[r][c] != "#"


words = sys.stdin.read().split()
rows = int(words[0])
grid = [list(row) for row in words[1:rows + 1]]
moves = words[rows + 1]
r, c = find(grid, "@")
coins = 0
for move in moves:
    down, right = STEPS[move]
    if not can_enter(grid, r + down, c + right):
        continue
    r += down
    c += right
    if grid[r][c] == "o":
        coins += 1
    grid[r][c] = "."
print("at", r + 1, c + 1)
print("coins", coins)
`,
  door: prog`
import sys

STEPS = {"n": (-1, 0), "e": (0, 1), "s": (1, 0), "w": (0, -1)}


def find(grid, mark):
    for r, row in enumerate(grid):
        if mark in row:
            return r, row.index(mark)


def can_enter(grid, r, c, has_key):
    if r < 0 or r == len(grid) or c < 0 or c == len(grid[0]):
        return False
    if grid[r][c] == "D":
        return has_key
    return grid[r][c] != "#"


words = sys.stdin.read().split()
rows = int(words[0])
grid = [list(row) for row in words[1:rows + 1]]
moves = words[rows + 1]
r, c = find(grid, "@")
coins = 0
has_key = False
for move in moves:
    down, right = STEPS[move]
    if not can_enter(grid, r + down, c + right, has_key):
        continue
    r += down
    c += right
    if grid[r][c] == "o":
        coins += 1
    if grid[r][c] == "k":
        has_key = True
    grid[r][c] = "."
print("at", r + 1, c + 1)
print("coins", coins)
`,
  lamp: prog`
import sys

STEPS = {"n": (-1, 0), "e": (0, 1), "s": (1, 0), "w": (0, -1)}


def find(grid, mark):
    for r, row in enumerate(grid):
        if mark in row:
            return r, row.index(mark)


def can_enter(grid, r, c, has_key):
    if r < 0 or r == len(grid) or c < 0 or c == len(grid[0]):
        return False
    if grid[r][c] == "D":
        return has_key
    return grid[r][c] != "#"


words = sys.stdin.read().split()
rows = int(words[0])
grid = [list(row) for row in words[1:rows + 1]]
moves = words[rows + 1]
oil = int(words[rows + 2])
r, c = find(grid, "@")
coins = 0
has_key = False
steps = 0
end = "inside"
for move in moves:
    down, right = STEPS[move]
    if not can_enter(grid, r + down, c + right, has_key):
        continue
    r += down
    c += right
    steps += 1
    if grid[r][c] == "o":
        coins += 1
    if grid[r][c] == "k":
        has_key = True
    if grid[r][c] == "X":
        end = "out"
        break
    grid[r][c] = "."
    if steps == oil:
        end = "dark"
        break
print("at", r + 1, c + 1)
print("coins", coins)
print(f"{end}, steps {steps}")
`,
  draw: prog`
import sys

STEPS = {"n": (-1, 0), "e": (0, 1), "s": (1, 0), "w": (0, -1)}


def find(grid, mark):
    for r, row in enumerate(grid):
        if mark in row:
            return r, row.index(mark)


def can_enter(grid, r, c, has_key):
    if r < 0 or r == len(grid) or c < 0 or c == len(grid[0]):
        return False
    if grid[r][c] == "D":
        return has_key
    return grid[r][c] != "#"


words = sys.stdin.read().split()
rows = int(words[0])
grid = [list(row) for row in words[1:rows + 1]]
moves = words[rows + 1]
oil = int(words[rows + 2])
r, c = find(grid, "@")
grid[r][c] = "."
coins = 0
has_key = False
steps = 0
end = "inside"
for move in moves:
    down, right = STEPS[move]
    if not can_enter(grid, r + down, c + right, has_key):
        continue
    r += down
    c += right
    steps += 1
    if grid[r][c] == "o":
        coins += 1
    if grid[r][c] == "k":
        has_key = True
    if grid[r][c] == "X":
        end = "out"
        break
    grid[r][c] = "."
    if steps == oil:
        end = "dark"
        break
print("at", r + 1, c + 1)
print("coins", coins)
print(f"{end}, steps {steps}")
grid[r][c] = "@"
for row in grid:
    print("".join(row))
`,
}
export default solutions
