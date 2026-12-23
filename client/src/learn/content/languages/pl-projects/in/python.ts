import type { LangPack } from '../../pack'
import { prog } from '../../prog'
import done from '../solutions/python'

/* The three projects in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-proj-ledger': prog`
expenses = []          # @start
for n in [{=amounts}]:
  if n == 0:
    if expenses:
      expenses.pop()   # @undo
  elif n < 1:
    print("refused")   # @refuse
  else:
    expenses.append(n) # @keep
print(sum(expenses))   # @total
`,
    'pl-proj-report': prog`
sums = {}                    # @start
for name, n in expenses:
  old = sums.get(name, 0)    # @add
  sums[name] = old + n       # @add

ranked = sorted(sums,        # @sort
  key=sums.get,              # @sort
  reverse=True)              # @sort
for name in ranked:
  print(name, sums[name])    # @print
`,
    'pl-proj-clean': prog`
def clean(word):
  small = word.lower()
  return "".join(
    c for c in small
    if "a" <= c <= "z")

different = set()
for piece in text.split():  # @split
  word = clean(piece)
  if word:                  # @empty
    different.add(word)     # @new,old
print(len(different))       # @print
`,
    'pl-proj-index': prog`
counts, lines_of = {}, {}      # @start
for number, line in enumerate(
    lines, 1):
  for word in line.split():
    old = counts.get(word, 0)
    counts[word] = old + 1     # @count
    on = lines_of.setdefault(
      word, [])
    if number not in on:
      on.append(number)        # @line
top = most_used(counts)        # @done
print(top[0], *lines_of[top[0]]) # @print
`,
    'pl-proj-walk': prog`
r, c = find(grid, "@")     # @start
for move in "{=moves}":
  down, right = STEPS[move]
  if not can_enter(        # @stay
      r + down, c + right):
    continue               # @stay
  r += down                # @go,coin
  c += right               # @go,coin
  if grid[r][c] == "o":
    coins += 1             # @coin
    grid[r][c] = "."       # @coin
print("at", r + 1, c + 1)  # @print
`,
    'pl-proj-lamp': prog`
oil = {=oil}                # @start
for move in moves:
  if not can_enter(move):
    continue              # @shut
  steps += 1              # @go
  if here == "k":
    has_key = True        # @key
  if here == "D":
    grid[r][c] = "."      # @open
  if here == "X":
    end = "out"           # @out
    break
  if steps == oil:
    end = "dark"          # @dark
    break
`,
  },
  syntax: {
    commands: [
      'for line in ',
      ['sys.stdin', 'hands you one line after another'],
      ':\n    command = line.',
      ['split()', 'cuts the line into a list of words'],
      '\n    if ',
      ['command[0]', 'the first word'],
      ' == "undo": …',
    ],
    add: ['sums[category] = ', ['sums.get(category, 0)', 'the sum so far, or 0 if there is none'], ' + ', ['amount', 'what is added now']],
    clean: [
      ['"".join(', 'puts the characters back into one text'],
      'c for c in ',
      ['word.lower()', 'the word in small letters'],
      ' if ',
      ['"a" <= c <= "z"', 'keeps only the letters a to z'],
      ')',
    ],
    step: [
      ['STEPS', 'one table instead of four ifs'],
      ' = {"n": ',
      ['(-1, 0)', 'one row up, same column'],
      ', "e": (0, 1), "s": (1, 0), "w": (0, -1)}\n',
      ['down, right', 'two names for the two numbers'],
      ' = STEPS[move]',
    ],
  },
  bridge: {
    commands: {
      code: prog`
for line in sys.stdin:
    command = line.split()
    if command[0] == "undo":
        expenses.pop()
`,
      rows: {
        until: { code: 'for line in sys.stdin:', look: 'py-stdin' },
        last: { code: 'expenses.pop()', look: 'pop()', means: 'gives', note: 'Stops with an error when the list is empty.' },
      },
    },
    sums: {
      code: prog`
sums[name] = sums.get(name, 0) + n
ranked = sorted(sums, key=sums.get, reverse=True)
`,
      rows: {
        add: { code: 'sums[name] = sums.get(name, 0) + n', look: 'py-get' },
        rank: { code: 'sorted(sums, key=sums.get, reverse=True)', look: 'py-sorted' },
      },
    },
    clean: {
      code: prog`
letter = "a" <= c <= "z"
words = line.split()
`,
      rows: {
        letters: { code: '"a" <= c <= "z"', look: 'chain', note: 'Two comparisons in one, as in maths.' },
        split: {
          code: 'line.split()',
          look: 'split()',
          note: 'With nothing between the brackets, any run of spaces is one gap.',
        },
      },
    },
    index: {
      code: prog`
if word not in ignored:
    print(length, "#" * n)
`,
      rows: {
        has: { code: 'word in ignored', look: 'in', note: 'Works for a list, a set and a map.' },
        row: { code: '"#" * n', look: 'times' },
      },
    },
    map: {
      code: prog`
place = grid[r][c]
row = row[:c] + "." + row[c + 1:]
`,
      rows: {
        cell: { code: 'grid[r][c]', look: '[][]' },
        change: {
          code: 'row = row[:c] + "." + row[c + 1:]',
          look: 'py-slice',
          note: 'A text can’t be changed. Build a new one, or use a list of characters.',
        },
      },
    },
    end: {
      code: prog`
has_key = False
print(f"{end}, steps {steps}")
`,
      rows: {
        yes: { code: 'has_key = False', look: 'False' },
        say: { code: 'f"{end}, steps {steps}"', look: 'f-string' },
      },
    },
  },
  labs: {
    replay: {
      code: prog`
expenses = [120, 40]
expenses.pop()
expenses.append(5)
print("total", sum(expenses))
`,
      out: 'total 125\n',
    },
    equal: {
      code: prog`
sums = {"tea": 50, "bus": 90, "pen": 50}
print(*sorted(sums, key=sums.get, reverse=True))
`,
      out: 'bus tea pen\n',
    },
    pieces: {
      code: prog`
text = "a  b"
print(len(text.split(" ")))
`,
      out: '3\n',
    },
    two: {
      code: prog`
counts = {"sea": 2, "the": 3, "big": 2}
ranked = sorted(counts, key=lambda word: (-counts[word], word))
print(*ranked[:2])
`,
      out: 'the big\n',
    },
    bump: {
      code: prog`
row = "@..#."
c = 0
for _ in range(5):
    if c + 1 < len(row) and row[c + 1] != "#":
        c += 1
print(c + 1)
`,
      out: '3\n',
    },
    drop: {
      code: prog`
oil = 2
exit_at = 2
for step in range(1, 6):
    if step == exit_at:
        print("out")
        break
    if step == oil:
        print("dark")
        break
`,
      out: 'out\n',
    },
  },
  breaks: {
    left: {
      code: prog`
limits = {"food": 200}
sums = {"food": 120, "bus": 40}
for category in sums:
    left = limits[category] - sums[category]
    print(category, "has", left, "left")
`,
      kind: 'runtime',
      line: 4,
      shows: 'food has 80 left\nTraceback (most recent call last):\n  File "main.py", line 4, in <module>\n    left = limits[category] - sums[category]\n           ~~~~~~^^^^^^^^^^\nKeyError: \'bus\'',
      match: "KeyError: 'bus'",
      why: '`limits["bus"]` asks for a key that is not there, and Python stops. Ask with `in` first.',
      fix: prog`
limits = {"food": 200}
sums = {"food": 120, "bus": 40}
for category in sums:
    if category in limits:
        left = limits[category] - sums[category]
        print(category, "has", left, "left")
`,
      out: 'food has 80 left\n',
    },
    edge: {
      code: prog`
row = "@."
c = 0
for _ in range(3):
    if row[c + 1] != "#":
        c += 1
print("at", c + 1)
`,
      kind: 'runtime',
      line: 4,
      shows: 'Traceback (most recent call last):\n  File "main.py", line 4, in <module>\n    if row[c + 1] != "#":\n       ~~~^^^^^^^\nIndexError: string index out of range',
      match: 'IndexError: string index out of range',
      why: 'After the first step, `c + 1` is 2, and the row has only places 0 and 1. Ask whether it is on the map first.',
      fix: prog`
row = "@."
c = 0
for _ in range(3):
    if c + 1 < len(row) and row[c + 1] != "#":
        c += 1
print("at", c + 1)
`,
      out: 'at 2\n',
    },
  },
  arrange: {
    kinds: {
      lines: [
        'kept = []',
        'for n in [5, 4, 0, 7, -3]:',
        '    if n == 0:',
        '        kept.{{pop()|pop(0)}}',
        '    elif n {{<|>}} 0:',
        '        print("refused", n)',
        '    else:',
        '        kept.append(n)',
        'print({{sum(kept)|len(kept)}})',
      ],
      out: 'refused -3\n12\n',
    },
    best: {
      before: prog`
words = ["sea", "big", "bag", "the"]
counts = [2, 3, 3, 1]
`,
      lines: [
        'best = 0',
        'for i in range(len(words)):',
        '    more = counts[i] - counts[best]',
        '    if more {{>|<}} 0 or (more == 0 and words[i] {{<|>}} words[best]):',
        '        best = i',
        'print({{words[best]|best}})',
      ],
      out: 'bag\n',
    },
  },
  makes: {
    total: {
      starter: prog`
import sys


expenses = []
for line in sys.stdin:
    command = line.split()
    # command is a list such as ["add", "food", "120"]
print("total", 0)
`,
      idiom: '`sum(...)` over a generator adds up without a list in between.',
    },
    refuse: { starter: done.total, idiom: '`continue` early, so the good case is not indented.' },
    undo: { starter: done.refuse, idiom: '`if expenses:` is true when the list has something in it.' },
    groups: { starter: done.undo, idiom: '`collections.defaultdict(int)` starts every missing sum at 0.' },
    order: { starter: done.groups, idiom: '`sorted` never swaps equal items, also with `reverse=True`.' },
    limits: { starter: done.order, idiom: '`limits.get(category)` hands back `None` instead of stopping.' },
    count: {
      starter: prog`
import sys


lines = sys.stdin.read().splitlines()
print("lines", len(lines))
`,
      idiom: '`for line in sys.stdin` reads one line at a time, so a huge file fits.',
    },
    clean: { starter: done.count, idiom: '`str.isalpha` knows the letters of every language, not only a to z.' },
    top: {
      starter: done.clean,
      idiom: '`collections.Counter(words).most_common(3)` is ready-made, but equal ones keep the order they came in.',
    },
    ignore: { starter: done.top, idiom: 'A `set` answers `in` at once, however many words it holds.' },
    where: { starter: done.ignore, idiom: '`enumerate(lines, 1)` counts along, starting from 1.' },
    lengths: { starter: done.where, idiom: '`"#" * n` repeats a text n times.' },
    place: {
      starter: prog`
import sys


words = sys.stdin.read().split()
rows = int(words[0])
grid = words[1:rows + 1]
print("at", rows, len(grid[0]))
`,
      idiom: '`enumerate(grid)` gives the row number together with the row.',
    },
    walk: { starter: done.place, idiom: 'A dictionary of pairs replaces four `if`s.' },
    coins: { starter: done.walk, idiom: 'Strings can’t be changed, so each row is a `list` of characters.' },
    door: { starter: done.coins, idiom: 'Functions that answer yes or no often begin with `is`, `has` or `can`.' },
    lamp: { starter: done.door, idiom: 'A `for` may have an `else`: it runs only if no `break` did.' },
    draw: { starter: done.lamp, idiom: '`"".join(row)` turns a list of characters back into text.' },
  },
  reviews: {
    tracker: {
      names: {
        before: prog`
def total(x):
    return sum(b for a, b in x)
`,
        after: prog`
def total(expenses):
    return sum(amount for _, amount in expenses)
`,
      },
      once: {
        before: prog`
        over = sums[category] - limits.get(category, sums[category])
        if over > 0:
            print(f"{category} {sums[category]} over by {over}")
        else:
            print(f"{category} {sums[category]}")
`,
        after: prog`
        line = f"{category} {sums[category]}"
        over = sums[category] - limits.get(category, sums[category])
        if over > 0:
            line += f" over by {over}"
        print(line)
`,
      },
    },
    counter: {
      number: {
        before: prog`
    return ranked[:3]
`,
        after: prog`
    return ranked[:TOP]
`,
      },
      job: {
        before: prog`
    for piece in line.lower().split():
        word = ""
        for c in piece:
            if "a" <= c <= "z":
                word += c
        if word == "":
            continue
`,
        after: prog`
    for word in words_of(line):
`,
      },
    },
    game: {
      table: {
        before: prog`
    down, right = 0, 0
    if move == "n":
        down = -1
    elif move == "e":
        right = 1
    elif move == "s":
        down = 1
    else:
        right = -1
`,
        after: prog`
    down, right = STEPS[move]
`,
      },
      question: {
        before: prog`
    if r + down < 0 or r + down == len(grid) or c + right < 0 or c + right == len(grid[0]) or grid[r + down][c + right] == "#" or (grid[r + down][c + right] == "D" and not has_key):
`,
        after: prog`
    if not can_enter(grid, r + down, c + right, has_key):
`,
      },
    },
  },
}
export default pack
