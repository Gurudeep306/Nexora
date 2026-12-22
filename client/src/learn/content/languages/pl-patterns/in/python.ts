import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns, in Python. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-pat-rect': prog`
for r in range(1, rows + 1):   # @start,row
    for c in range(1, cols + 1):   # @again
        print("*", end="")   # @cell
    print()   # @line,done
`,
    'pl-pat-triangle': prog`
for r in range(1, n + 1):   # @start,row
    for c in range(1, r + 1):   # @again
        print("*", end="")   # @cell
    print()   # @line,done
`,
    'pl-pat-pyramid': prog`
for r in range(1, n + 1):   # @start,row
    for c in range(1, n - r + 1):
        print(" ", end="")   # @space
    for c in range(1, 2 * r):
        print("*", end="")   # @star
    print()   # @line,done
`,
    'pl-pat-numbers': prog`
for r in range(1, n + 1):   # @start,row
    for c in range(1, n + 1):
        print(f"{r * c:4}", end="")   # @cell
    print()   # @line,done
`,
    'pl-pat-frame': prog`
for r in range(1, n + 1):   # @start
    for c in range(1, n + 1):
        if (r == 1 or r == n   # @ask
                or c == 1 or c == n):
            print("*", end="")   # @star
        else:
            print(" ", end="")   # @space
    print()   # @line,done
`,
  },
  syntax: {
    put: [['print', 'normally ends the line'], '(', ['"*"', 'what to print'], ', ', ['end=""', 'end with nothing: stay on this line'], ')'],
    upto: ['for ', ['c', 'the column'], ' in range(', ['1', 'where it starts'], ', ', ['r + 1', 'the last column is the row number; range stops one before'], '):'],
    spaces: ['for ', ['c', 'the column'], ' in range(', ['1', 'where it starts'], ', ', ['n - r + 1', 'fewer spaces on every row; range stops one before'], '):'],
    width: ['print(', ['f', 'text with values in { }'], '"{', ['r * c', 'row times column'], [':4', 'in 4 places'], '}", ', ['end=""', 'stay on this line'], ')'],
    edges: [['r == 1', 'the top row'], ' ', ['or', 'one yes is enough'], ' ', ['r == n', 'the bottom row'], ' or ', ['c == 1', 'the left column'], ' or ', ['c == n', 'the right column']],
  },
  bridge: {
    nest: {
      code: prog`
for r in range(1, 4):
    for c in range(1, 6):
        print("*", end="")
    print()`,
      rows: {
        stay: { code: 'print("*", end="")', look: 'print("*", end="")' },
        end: { code: 'print()', look: 'print()' },
      },
    },
    upto: {
      code: prog`
for r in range(1, n + 1):
    for c in range(1, r + 1):
        print("*", end="")
    print()`,
      rows: {
        last: { code: 'range(1, r + 1)', look: 'python', note: 'range stops one before its end, so write r + 1.' },
      },
    },
    repeat: {
      code: 'print(" " * (n - r) + "*" * r)',
      rows: {
        many: { code: '"*" * r', look: '* r', note: 'Text times a number.' },
      },
    },
    width: {
      code: prog`
for r in range(1, n + 1):
    for c in range(1, n + 1):
        print(f"{r * c:4}", end="")
    print()`,
      rows: {
        four: { code: ':4', look: ':4' },
      },
    },
    edges: {
      code: prog`
if r == 1 or r == n or c == 1 or c == n:
    print("*", end="")
else:
    print(" ", end="")`,
      rows: {
        any: { code: 'r == 1 or r == n', look: '== or' },
      },
    },
  },
  labs: {
    rect: {
      code: prog`
for r in range(1, 3):
    for c in range(1, 5):
        print("*", end="")
    print()
`,
      out: '****\n****\n',
    },
    down: {
      code: prog`
for r in range(1, 4):
    for c in range(r, 4):
        print("*", end="")
    print()
`,
      out: '***\n**\n*\n',
    },
    lean: {
      code: prog`
n = 3
for r in range(1, n + 1):
    for c in range(1, n - r + 1):
        print(" ", end="")
    for c in range(1, r + 1):
        print("*", end="")
    print()
`,
      out: '  *\n **\n***\n',
    },
    digits: {
      code: prog`
for r in range(1, 4):
    for c in range(1, r + 1):
        print(c, end="")
    print()
`,
      out: '1\n12\n123\n',
    },
    count: {
      code: prog`
n = 4
for r in range(1, n + 1):
    for c in range(1, n + 1):
        if r == 1 or r == n or c == 1 or c == n:
            print("*", end="")
        else:
            print(" ", end="")
    print()
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  breaks: {
    newline: {
      kind: 'wrong',
      line: 4,
      code: prog`
for r in range(1, 3):
    for c in range(1, 4):
        print("*", end="")
        print()
`,
      shows: '*\n*\n*\n*\n*\n*\n',
      why: 'The line ends after every star, because that line stands inside the inner loop. It belongs after it.',
      fix: prog`
for r in range(1, 3):
    for c in range(1, 4):
        print("*", end="")
    print()
`,
      out: '***\n***\n',
    },
    zero: {
      kind: 'wrong',
      line: [1, 2],
      code: prog`
for r in range(3):
    for c in range(r):
        print("*", end="")
    print()
`,
      shows: '\n*\n**\n',
      why: 'Counting from 0 makes the first row 0 stars long. Start the rows at 1, or print r + 1 stars.',
      fix: prog`
for r in range(1, 4):
    for c in range(1, r + 1):
        print("*", end="")
    print()
`,
      out: '*\n**\n***\n',
    },
    slope: {
      kind: 'wrong',
      line: 3,
      code: prog`
n = 3
for r in range(1, n + 1):
    for c in range(1, r + 1):
        print(" ", end="")
    for c in range(1, r + 1):
        print("*", end="")
    print()
`,
      shows: ' *\n  **\n   ***\n',
      why: 'The spaces grow with the row, so every row is pushed further right. They have to shrink: n - r.',
      fix: prog`
n = 3
for r in range(1, n + 1):
    for c in range(1, n - r + 1):
        print(" ", end="")
    for c in range(1, r + 1):
        print("*", end="")
    print()
`,
      out: '  *\n **\n***\n',
    },
    columns: {
      kind: 'wrong',
      line: 3,
      code: prog`
for r in range(3, 5):
    for c in range(1, 5):
        print(f"{r * c} ", end="")
    print()
`,
      shows: '3 6 9 12 \n4 8 12 16 \n',
      why: 'Numbers with two digits push the rest along. Give every number the same width.',
      fix: prog`
for r in range(3, 5):
    for c in range(1, 5):
        print(f"{r * c:4}", end="")
    print()
`,
      out: '   3   6   9  12\n   4   8  12  16\n',
    },
    corners: {
      kind: 'wrong',
      line: 4,
      code: prog`
n = 4
for r in range(1, n + 1):
    for c in range(1, n + 1):
        if (r == 1 or r == n) and (c == 1 or c == n):
            print("*", end="")
        else:
            print(" ", end="")
    print()
`,
      shows: '*  *\n    \n    \n*  *\n',
      why: '"And" wants a cell on two edges at once, which only the corners are. One edge is enough: "or".',
      fix: prog`
n = 4
for r in range(1, n + 1):
    for c in range(1, n + 1):
        if r == 1 or r == n or c == 1 or c == n:
            print("*", end="")
        else:
            print(" ", end="")
    print()
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  arrange: {
    triangle: {
      before: prog`
n = int(input())`,
      lines: [
        'for r in range(1, n + 1):',
        '    for c in range(1, {{r|n}} + 1):',
        '        print("*", end="")',
        '    print()',
      ],
      out: '*\n**\n***\n',
    },
    floyd: {
      before: prog`
n = int(input())`,
      lines: [
        'k = 1',
        'for r in range(1, n + 1):',
        '    for c in range(1, {{r|n}} + 1):',
        '        print(f"{k:4}", end="")',
        '        k = k + 1',
        '    print()',
      ],
      out: '   1\n   2   3\n   4   5   6\n',
    },
  },
  makes: {
    rect: {
      starter: prog`
rows, cols = map(int, input().split())
for r in range(1, rows + 1):
    print("*", end="")   # one star is not a row
    print()
`,
      idiom: 'Python can repeat text, so the inner loop becomes `print("*" * cols)`.',
    },
    down: {
      starter: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, r + 1):
        print("*", end="")
    print()
`,
      idiom: 'Or let the rows count down: `for r in range(n, 0, -1):`, with r stars in each.',
    },
    pyramid: {
      starter: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n - r + 1):
        print(" ", end="")
    for c in range(1, r + 1):
        print("*", end="")
    print()
`,
      idiom: 'In one line: `print(" " * (n - r) + "*" * (2 * r - 1))`.',
    },
    table: {
      starter: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n + 1):
        print(f"{c:4}", end="")
    print()
`,
      idiom: '`{x:4}` puts numbers to the right but text to the left. `{x:>4}` is right for both.',
    },
    frame: {
      starter: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n + 1):
        if r == 1 or r == n:
            print("*", end="")
        else:
            print(" ", end="")
    print()
`,
      idiom: 'Give the question a name: `edge = r in (1, n) or c in (1, n)`.',
    },
  },
}
export default pack
