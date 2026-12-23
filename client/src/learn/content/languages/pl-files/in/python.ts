import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-file-write': prog`
# list.txt holds old text        # @start
f = open("list.txt", "w")        # @open
for word in words:
    f.write(word + "\n")         # @put
f.close()                        # @close
# the end                        # @done`,
    'pl-file-lines': prog`
total = 0                        # @start
with open("prices.txt") as f:
    for line in f:               # @end
        total += int(line)       # @read
print(total)                     # @done`,
    'pl-file-close': prog`
try:
    with open(name) as f:        # @open,close
        for line in f:
            check(int(line))     # @read,fail
    print("all read")            # @done
except ValueError:
    print("bad line")            # @tell`,
    'pl-file-missing': prog`
try:                             # @start
    with open(name) as f:        # @look,fail
        best = f.read()          # @found
except FileNotFoundError:
    best = 0                     # @plan
print(best)                      # @done`,
  },
  syntax: {
    write: [
      ['with', 'closes the file when the block ends'],
      ' open("list.txt", ',
      ['"w"', 'for writing: starts from empty'],
      ') as ',
      ['f', 'the open file'],
      ':\n    ',
      ['f.write(', 'puts text into the file'],
      '"tea',
      ['\\n', 'ends the line; write adds none itself'],
      '")',
    ],
    lines: [
      'with open("prices.txt") as f:\n    ',
      ['for line in f:', 'one line each time round'],
      '\n        line = line',
      ['.strip()', 'takes off the newline and spaces'],
      '\n        print(',
      ['line', 'a text, not a number'],
      ')',
    ],
    close: [
      ['with', 'whatever happens, close at the end'],
      ' open("marks.txt") as f:\n    ',
      ['n = int(f.readline())', 'may fail; the file is closed anyway'],
      '\n',
      ['print(n)', 'out of the block: closed already'],
    ],
    missing: [
      'try:\n    with ',
      ['open("best.txt")', 'raises if there is no such file'],
      ' as f:\n        best = int(f.read())\nexcept ',
      ['FileNotFoundError', 'only this reason, no other'],
      ':\n    ',
      ['best = 0', 'the plan for the first run'],
    ],
  },
  bridge: {
    write: {
      code: prog`
with open("list.txt", "w") as f:
    f.write("tea\n")`,
      rows: {
        write: { code: 'open("list.txt", "w")', look: '"w"' },
        add: { code: 'open("list.txt", "a")', look: '"a"' },
        all: { code: 'f.read()', look: 'read' },
      },
    },
    lines: {
      code: prog`
with open("list.txt") as f:
    for line in f:
        print(line.strip())`,
      rows: {
        loop: { code: 'for line in f:', look: 'for line' },
        mark: { code: 'line.strip()', look: 'on the line', means: 'stays on' },
        stop: { code: 'by itself', look: 'by itself' },
      },
    },
    close: {
      code: prog`
with open("list.txt") as f:
    use(f)`,
      rows: {
        how: { code: 'with open(…) as f:', look: 'with' },
        when: { code: 'at the end of the block', look: 'block' },
        forget: { code: 'text may be missing', look: 'text may be missing' },
      },
    },
    missing: {
      code: prog`
try:
    f = open("best.txt")
except FileNotFoundError:
    print("no such file")`,
      rows: {
        says: { code: 'FileNotFoundError', look: 'an exception' },
        only: { code: 'except FileNotFoundError:', look: 'by its kind' },
        ask: { code: 'Path("best.txt").exists()', look: 'exists' },
      },
    },
  },
  labs: {
    write: {
      code: prog`
with open("list.txt", "w") as f:
    f.write("tea\n")
    f.write("milk\n")

with open("list.txt", "w") as f:
    f.write("rice\n")

with open("list.txt") as f:
    print(f.read(), end="")
`,
      out: 'rice\n',
    },
    lines: {
      code: prog`
with open("list.txt", "w") as f:
    f.write("tea\n\nmilk\n")

count = 0
with open("list.txt") as f:
    for line in f:
        count += 1
        print(count, line.strip())
print(count, "lines")
`,
      out: '1 tea\n2 \n3 milk\n3 lines\n',
    },
    close: {
      code: prog`
with open("marks.txt", "w") as f:
    f.write("80\nx\n")


def read_marks():
    f = open("marks.txt")
    try:
        for line in f:
            print(int(line))
    finally:                    # what "with" does for you
        f.close()
        print("closed")


try:
    read_marks()
except ValueError:
    print("bad line")
`,
      out: '80\nclosed\nbad line\n',
    },
    missing: {
      code: prog`
import os

if os.path.exists("visits.txt"):
    os.remove("visits.txt")     # so that this is the first run


def visit():
    try:
        with open("visits.txt") as f:
            n = int(f.read())
    except FileNotFoundError:
        n = 0
    n += 1
    with open("visits.txt", "w") as f:
        f.write(str(n))
    print("visit", n)


visit()
visit()
`,
      out: 'visit 1\nvisit 2\n',
    },
  },
  breaks: {
    write: {
      code: prog`
with open("list.txt", "w") as f:
    f.write("tea\n")

with open("list.txt", "w") as f:
    f.write("milk\n")

print(open("list.txt").read(), end="")
`,
      kind: 'wrong',
      line: 4,
      shows: 'milk\n',
      why: 'The second `"w"` empties the file again, and tea is gone. To add at the end, open it with `"a"`.',
      fix: prog`
with open("list.txt", "w") as f:
    f.write("tea\n")

with open("list.txt", "a") as f:
    f.write("milk\n")

print(open("list.txt").read(), end="")
`,
      out: 'tea\nmilk\n',
    },
    lines: {
      code: prog`
with open("list.txt", "w") as f:
    f.write("tea\nmilk\ntea\n")

lines = 0
tea = 0
with open("list.txt") as f:
    for line in f:
        lines += 1
        if line == "tea":
            tea += 1
print(f"{lines} lines, {tea} tea")
`,
      kind: 'wrong',
      line: [9, 7],
      shows: '3 lines, 0 tea\n',
      why: 'Each line still has its newline: it is `"tea\\n"`, and that is not equal to `"tea"`.',
      fix: prog`
with open("list.txt", "w") as f:
    f.write("tea\nmilk\ntea\n")

lines = 0
tea = 0
with open("list.txt") as f:
    for line in f:
        lines += 1
        if line.strip() == "tea":
            tea += 1
print(f"{lines} lines, {tea} tea")
`,
      out: '3 lines, 2 tea\n',
    },
    close: {
      code: prog`
f = open("list.txt", "w")
f.write("tea\n")
f.write("milk\n")

count = 0
for line in open("list.txt"):
    count += 1
print(count, "lines")
`,
      kind: 'wrong',
      line: [3, 1, 2],
      shows: '0 lines\n',
      why: 'f was never closed. Both words still wait in memory, and the file on the disk is empty.',
      fix: prog`
with open("list.txt", "w") as f:
    f.write("tea\n")
    f.write("milk\n")

count = 0
for line in open("list.txt"):
    count += 1
print(count, "lines")
`,
      out: '2 lines\n',
    },
    missing: {
      code: prog`
with open("best.txt") as f:
    best = f.read()
print("best:", best)
`,
      kind: 'runtime',
      line: 1,
      shows: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    with open("best.txt") as f:
         ~~~~^^^^^^^^^^^^
FileNotFoundError: [Errno 2] No such file or directory: 'best.txt'`,
      match: 'FileNotFoundError',
      why: 'The last line says it all: no such file, and which one. On the first run that is normal, so plan for it.',
      fix: prog`
try:
    with open("best.txt") as f:
        best = f.read()
except FileNotFoundError:
    best = "0"
print("best:", best)
`,
      out: 'best: 0\n',
    },
  },
  arrange: {
    add: {
      before: prog`
with open("list.txt", "w") as f:
    f.write("old\n")
`,
      lines: [
        'with open("list.txt", {{"w"|"a"|"r"}}) as f:',
        '    f.write("tea\\n")',
        'with open("list.txt", {{"a"|"w"}}) as f:',
        '    f.write("milk\\n")',
      ],
      after: prog`

print(open("list.txt").read(), end="")
`,
      out: 'tea\nmilk\n',
    },
    safe: {
      before: prog`
def close(f):
    f.close()
    print("closed")


for text in ["7", "x"]:
    with open("mark.txt", "w") as f:
        f.write(text)
`,
      lines: [
        '    f = open("mark.txt")',
        '    try:',
        '        print({{int(f.read())|f.read()}})',
        '    except ValueError:',
        '        print("no number")',
        '    {{finally|else}}:',
        '        close(f)',
      ],
      out: '7\nclosed\nno number\nclosed\n',
    },
  },
  makes: {
    save: {
      idiom: '`print(word, file=f)` writes to a file and adds the newline.',
      starter: prog`
input()
words = input().split()

with open("list.txt", "w") as f:
    # write the words, one on each line
    pass

with open("list.txt") as f:
    for number, line in enumerate(f, 1):
        print(number, line.strip())
`,
    },
    total: {
      idiom: '`name, price = line.split()` takes the line apart in one go.',
      starter: prog`
import sys

with open("prices.txt", "w") as f:
    f.write(sys.stdin.read())

items = 0
total = 0
with open("prices.txt") as f:
    for line in f:
        # an empty line, or an item such as "tea 20"
        items += len(line)
print(items, total)
`,
    },
    sum: {
      idiom: 'With a real file, `with open(…) as f:` does all of this.',
      starter: prog`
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
# what if total_of fails?
print(total_of(f))
close(f)
`,
    },
    best: {
      idiom: '`Path("best.txt").write_text(…)` opens, writes and closes in one call.',
      starter: prog`
import os

old = input()                   # "none", or what best.txt holds
score = int(input())
if old == "none":
    if os.path.exists("best.txt"):
        os.remove("best.txt")
else:
    with open("best.txt", "w") as f:
        f.write(old + "\n")

# read best.txt if it exists, and save score if it is better


print(open("best.txt").read() if os.path.exists("best.txt") else "no file\n", end="")
`,
    },
  },
}
export default pack
