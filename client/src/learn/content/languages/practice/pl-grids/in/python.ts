import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    edge: {
      starter: prog`
# This part reads the grid g.
rows, cols = map(int, input().split())
g = [[int(word) for word in input().split()] for r in range(rows)]

flowers = 0
# your code here
print(flowers)
`,
      idiom: 'Shorter: `if r in (0, rows - 1) or c in (0, cols - 1):`.',
    },
    snake: {
      starter: prog`
# This part reads rows and cols.
rows, cols = map(int, input().split())

for r in range(rows):
    for c in range(cols):
        house = 0  # your code here
        print(house, end=" ")
    print()
`,
      idiom: 'Another way: make each row a list, and print every second one backwards with `row[::-1]`.',
    },
    around: {
      starter: prog`
# This part reads your seat, row and col, and the grid room.
row, col = map(int, input().split())
rows, cols = map(int, input().split())
room = [[int(word) for word in input().split()] for r in range(rows)]

taken = 0
# your code here
print(taken)
`,
      idiom: 'Without `0 <= r`, Python would quietly read `room[-1]`, the last row, and give a wrong number.',
    },
    photo: {
      starter: prog`
# This part reads the grid g.
rows, cols = map(int, input().split())
g = [[int(word) for word in input().split()] for r in range(rows)]

# your code here
`,
      idiom: 'In one line: `zip(*g[::-1])`. Turn the rows upside down, then read column by column.',
    },
  },
}
export default pack
