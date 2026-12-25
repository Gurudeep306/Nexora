import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Reading input and printing output in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-io-streams': prog`
name = input()   # @start,read
print(f"Hello, {name}!")   # @write
`,
    'pl-io-lines': prog`
a = input()   # @start,first
b = input()   # @second
print(f"{b} {a}")   # @print
`,
    'pl-io-numbers': prog`
a, b = map(int, input().split())   # @start,a,b
print(a + b)   # @print
`,
    'pl-io-width': prog`
print(f"{7:4}")   # @start,one
print(f"{42:4}")   # @two
print(f"{365:4}")   # @three,done
`,
    'pl-io-buffer': prog`
print(1, flush=True)   # @slow1
print(2, flush=True)   # @slow2
print(3, flush=True)   # @slow3
print(1)   # @fill1
print(2)   # @fill2
print(3)   # @fill3
sys.stdout.flush()   # @flush
`,
  },
  syntax: {
    'read-two': [
      ['a, b', 'two names for two numbers'],
      ' = ',
      ['map(int, ', 'makes a number out of every piece'],
      ['input()', 'one line, as text'],
      ['.split()', 'cut into pieces at the spaces'],
      ')',
    ],
    'read-line': [
      ['name', 'where to keep it'],
      ' = ',
      ['input()', 'waits for one line, and gives it to you'],
    ],
    trim: [
      's.',
      ['strip()', 'spaces and line ends at both ends go away'],
    ],
    'read-int': [
      ['int', 'makes a number out of the text'],
      '(',
      ['input()', 'one line, as text'],
      ')',
    ],
    width: [
      'print(f"{',
      ['n', 'pushed to the right end'],
      ':',
      ['4', 'at least 4 places wide'],
      '}")',
    ],
    fast: [
      ['sys.stdin.read()', 'everything at once'],
      ['.split()', 'cut into pieces at spaces and line ends'],
    ],
  },
  bridge: {
    streams: {
      code: 'input()\nprint("hi")\nprint("note", file=sys.stderr)',
      rows: {
        line: { code: 'input()', look: 'input' },
        out: { code: 'print("hi")', look: 'print' },
        err: { code: 'print("note", file=sys.stderr)', look: 'sys.stderr', note: 'Needs import sys.' },
      },
    },
    lines: {
      code: 'input()',
      rows: {
        kept: { code: 'input()', look: 'input()', means: 'gone', note: 'The line end is gone.' },
        trim: { code: 's.strip()', look: 'strip' },
        end: { code: 'EOFError', look: 'EOFError', note: 'An error when no line is left.' },
      },
    },
    numbers: {
      code: 'a, b = map(int, input().split())',
      rows: {
        one: { code: 'int(input())', look: 'int(input())', note: 'Reads the whole line.' },
        two: { code: 'map(int, input().split())', look: 'map(int, …)' },
        bad: { code: 'ValueError', look: 'ValueError' },
        then: { none: true, instead: 'No trap: input() always reads whole lines.' },
      },
    },
    printing: {
      code: 'print(n, end="")\nprint(a, b)\nprint(f"{n:4}")',
      rows: {
        stay: { code: 'print(n, end="")', look: 'end=""' },
        between: { code: 'print(a, b)', look: 'print(a, b)', means: 'auto', note: 'The space comes by itself.' },
        width: { code: 'print(f"{n:4}")', look: '{n:4}' },
      },
    },
    fast: {
      code: 'print(1)\nsys.stdout.flush()',
      rows: {
        read: { code: 'sys.stdin.read().split()', look: 'sys.stdin.read' },
        write: { code: 'print("\\n".join(lines))', look: 'join', note: 'One print for all lines.' },
        now: { code: 'print(n, flush=True)', look: 'flush=True' },
      },
    },
  },
  labs: {
    greet: {
      code: prog`
name = input()
print(f"Hello, {name}!")
`,
      out: 'Hello, Asha!\n',
    },
    swap: {
      code: prog`
a = input()
b = input()
print(f"{b} {a}")
`,
      out: 'Goa Pune\n',
    },
    add: {
      code: prog`
a, b = map(int, input().split())
print(a + b)
`,
      out: '42\n',
    },
    brackets: {
      code: prog`
print(f"[{42:4}]")
`,
      out: '[  42]\n',
    },
    template: {
      code: prog`
import sys

a, b = map(int, sys.stdin.read().split())
print(a * b)
`,
      out: '35\n',
    },
  },
  breaks: {
    judge: {
      code: prog`
print("Your name?")
name = input()
print(f"Hello, {name}!")
`,
      line: 1,
      kind: 'wrong',
      shows: 'Your name?\nHello, Asha!\n',
      why: 'A judge gives the input and compares everything you print. "Your name?" was not asked for, so the answer counts as wrong.',
      fix: prog`
name = input()
print(f"Hello, {name}!")
`,
      out: 'Hello, Asha!\n',
    },
    greeting: {
      code: prog`
import sys

name = sys.stdin.readline()
print(f"Hello, {name}!")
`,
      line: 3,
      kind: 'wrong',
      shows: 'Hello, Asha Rao\n!\n',
      why: 'readline keeps the line end, so the ! landed on a new line. input() drops it.',
      fix: prog`
name = input()
print(f"Hello, {name}!")
`,
      out: 'Hello, Asha Rao!\n',
    },
    'text-sum': {
      code: prog`
a, b = input().split()
print(a + b)
`,
      line: 1,
      kind: 'wrong',
      shows: '45\n',
      why: 'a and b are texts, so + puts them side by side. Turn both into numbers with int.',
      fix: prog`
a, b = map(int, input().split())
print(a + b)
`,
      out: '9\n',
    },
    'one-space': {
      code: prog`
a = 3
b = 4
print(a + " " + b)
`,
      line: 3,
      kind: 'runtime',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 3, in <module>\n    print(a + " " + b)\n          ~~^~~~~\nTypeError: unsupported operand type(s) for +: \'int\' and \'str\'',
      match: 'unsupported operand',
      why: '+ won\'t join a number and a text. Give print both numbers, and it adds the space.',
      fix: prog`
a = 3
b = 4
print(a, b)
`,
      out: '3 4\n',
    },
    flush: { none: true, instead: 'Python hands over its output by itself when the program ends. Java and Go writers wait for you to say so.' },
  },
  arrange: {
    multiply: {
      before: 'import sys',
      lines: [
        'a, b = map(int, sys.stdin.read().split())',
        'area = a {{*|+|-}} b',
        'print(area)',
      ],
      out: '42\n',
    },
    double: {
      lines: [
        'n = int(input())',
        'n = n * {{2|1|3}}',
        'print(n)',
      ],
      out: '42\n',
    },
  },
  makes: {
    welcome: {
      starter: prog`
city = input()
print(f"{city}")
`,
      idiom: '`input()` for the line and an f-string for the answer, just like this.',
    },
    surname: {
      starter: prog`
first = input()
last = input()
print(f"{first} {last}")
`,
      idiom: 'Names such as `first` and `last` make the print line easy to check.',
    },
    area: {
      starter: prog`
width = 3
height = 4
print(width * height)
`,
      idiom: '`map(int, input().split())` is the line you see in every contest program.',
    },
    column: {
      starter: prog`
# This part reads a, b and c.
a, b, c = map(int, input().split())

print(a)
print(b)
print(c)
`,
      idiom: 'Numbers go right and texts go left by themselves; `>` and `<` choose.',
    },
    three: {
      starter: prog`
import sys

a, b, c = map(int, sys.stdin.read().split())
# print the sum the fast way
`,
      idiom: '`sys.stdin.read()` once, and one `print` at the end with everything joined.',
    },
  },
  questions: {
  },
}
export default pack
