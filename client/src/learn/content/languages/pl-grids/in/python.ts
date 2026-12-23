import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Grids in Python: a list of lists. Outputs are recorded from real runs. */

/** Reads "rows cols" and the grid. */
export const read = prog`
rows, cols = [int(w) for w in input().split()]
g = [[int(w) for w in input().split()] for r in range(rows)]
`

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-grid-cell': prog`
g = [[1, 2, 3, 4],        # @start
     [5, 6, 7, 8],
     [9, 10, 11, 12]]
print(g[r][c])            # @row,item
# the next line             @after
`,
    'pl-grid-line': prog`
g = [[7, 2, 9],           # @start,row
     [4, 8, 1]]
print(g[r][c])            # @where,item
`,
    'pl-grid-walk': prog`
total = 0                    # @byRowStart
for r in range(rows):
    for c in range(cols):
        total += g[r][c]     # @byRow
total = 0                    # @byColStart
for c in range(cols):
    for r in range(rows):
        total += g[r][c]     # @byCol
print(total)                 # @after
`,
  },
  syntax: {
    cells: [
      'g = [',
      ['[1, 2, 3]', 'row 0: a list of its own'],
      ',\n     ',
      ['[4, 5, 6]', 'row 1'],
      ']\nprint(',
      ['g[1]', 'first the row: 4, 5, 6'],
      ['[2]', 'then the place in that row: 6'],
      ')\nprint(',
      ['len(g)', 'how many rows: 2'],
      ', ',
      ['len(g[0])', 'how many places in row 0: 3'],
      ')',
    ],
    flat: [
      ['p', 'the position in the one long list'],
      ' = ',
      ['r * cols', 'skip r full rows'],
      ' + ',
      ['c', 'then c more'],
      '\nr = ',
      ['p // cols', 'how many full rows fit before p'],
      '\nc = ',
      ['p % cols', 'what is left over'],
    ],
    walk: [
      ['for row in g:', 'outside: one row after the other'],
      '\n    ',
      ['for x in row:', 'inside: every item of this row'],
      '\n        print(x, end=" ")\n    ',
      ['print()', 'the row is over: start a new line'],
    ],
  },
  bridge: {
    cells: {
      code: 'g = [[1, 2, 3], [4, 5, 6]]\nprint(g[1][2])',
      rows: {
        read: { code: 'g[1][2]', look: 'g[1][2]' },
        zeros: { code: '[[0] * 4 for r in range(3)]', look: 'comprehension', note: 'In short for: a loop that appends `[0] * 4` three times. `[[0] * 4] * 3` repeats one row.' },
        rows: { code: 'len(g)', look: 'len' },
        cols: { code: 'len(g[0])', look: 'len' },
      },
    },
    flat: {
      code: 'p = r * cols + c\nprint(line[p])',
      rows: {
        block: { none: true, instead: 'Keep one list and do the sum yourself, or use NumPy.' },
        apart: { code: '[[7, 2, 9], [4, 8, 1]]', look: '[[' },
        back: { code: 'p // cols', look: '//', note: 'With one `/` you get 2.25, not a row.' },
      },
    },
    walk: {
      code: 'for row in g:\n    for x in row:\n        print(x)',
      rows: {
        each: { code: 'for row in g:', look: 'in:' },
        item: { code: 'for x in row:', look: 'in:' },
        down: { code: 'for row in g: … row[0]', look: 'row[0]' },
        diagonal: { code: 'g[i][i]', look: 'g[i][i]' },
      },
    },
  },
  labs: {
    table: {
      code: prog`
g = []
for r in range(3):
    row = []
    for c in range(4):
        row.append((r + 1) * (c + 1))
    g.append(row)
for row in g:
    print(*row)
print("g[2][1] is", g[2][1])
`,
      out: '1 2 3 4\n2 4 6 8\n3 6 9 12\ng[2][1] is 6\n',
    },
    jagged: {
      code: prog`
g = []
for r in range(4):
    g.append(["#"] * (r + 1))
places = 0
for row in g:
    print("".join(row))
    places += len(row)
print(places)
`,
      out: '#\n##\n###\n####\n10\n',
    },
    flat: {
      code: prog`
line = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
cols = 4
r, c = 2, 1
p = r * cols + c
print("position", p)
print("item", line[p])
`,
      out: 'position 9\nitem 10\n',
    },
    diagonal: {
      code: prog`
g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
total = 0
for i in range(3):
    total += g[i][i]
print(total)
`,
      out: '15\n',
    },
  },
  breaks: {
    'first-grid': {
      code: prog`
g = [[0] * 3] * 2
g[0][0] = 7
for row in g:
    print(*row)
`,
      line: 1,
      kind: 'wrong',
      shows: '7 0 0\n7 0 0\n',
      why: '`* 2` did not make two rows. It made two arrows to **one** row, so a change shows up twice.',
      fix: prog`
g = []
for r in range(2):
    g.append([0] * 3)
g[0][0] = 7
for row in g:
    print(*row)
`,
      out: '7 0 0\n0 0 0\n',
    },
    'wrong-width': {
      code: prog`
line = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
rows, cols = 3, 4
r, c = 2, 1
print(line[r * rows + c])
`,
      line: 4,
      kind: 'wrong',
      shows: '8\n',
      why: 'To skip a row you skip its **width**: the number of columns. `r * rows` skips only 3 each time.',
      fix: prog`
line = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
rows, cols = 3, 4
r, c = 2, 1
print(line[r * cols + c])
`,
      out: '10\n',
    },
    'wrong-end': {
      code: prog`
g = [[1, 2, 3], [4, 5, 6]]
total = 0
for r in range(len(g)):
    for c in range(len(g)):
        total += g[r][c]
print(total)
`,
      line: 4,
      kind: 'wrong',
      shows: '12\n',
      why: '`len(g)` is the number of rows, 2. The columns need `len(g[r])`, so column 2 was never seen.',
      fix: prog`
g = [[1, 2, 3], [4, 5, 6]]
total = 0
for r in range(len(g)):
    for c in range(len(g[r])):
        total += g[r][c]
print(total)
`,
      out: '21\n',
    },
  },
  arrange: {
    'row-sums': { before: 'g = [[1, 2, 3], [4, 5, 6]]', lines: ['for row in g:', '    total = {{0|row[0]}}', '    for x in {{row|g}}:', '        total += x', '    print(total)'], out: '6\n15\n' },
    back: { before: 'cols = 3', lines: ['for p in range(6):', '    r = p {{// cols|% cols}}', '    c = p {{% cols|// cols}}', '    print(r, c)'], free: [[1, 2]], out: '0 0\n0 1\n0 2\n1 0\n1 1\n1 2\n' },
    turned: { before: 'g = [[1, 2, 3], [4, 5, 6]]', lines: ['for c in range({{3|2}}):', '    for r in range({{2|1}}):', '        print({{g[r][c]|g[0][c]}})'], out: '1\n4\n2\n5\n3\n6\n' },
  },
  makes: {
    'col-sums': { idiom: '`[sum(col) for col in zip(*g)]`: here `zip(*g)` hands out the columns.', starter: `${read}\n# your code here\n` },
    reshape: { idiom: '`print(*xs[i:i + width])` prints a whole row, for i in steps of width.', starter: 'width, *xs = [int(w) for w in input().split()]\n\n# your code here: print(x, end=" ") stays on the line\n' },
    peak: { idiom: '`max(cells, key=…)` over all (r, c) finds it too, and keeps the first of equal ones.', starter: `${read}\n# your code here\n` },
  },
  questions: {
    'gr-mem-lies': { code: 'g = [[1, 2, 3], [4, 5, 6]]' },
  },
}
export default pack
