import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  edge: prog`
# This part reads the grid g.
rows, cols = map(int, input().split())
g = [[int(word) for word in input().split()] for r in range(rows)]

flowers = 0
for r in range(rows):
    for c in range(cols):
        if r == 0 or r == rows - 1 or c == 0 or c == cols - 1:
            flowers += g[r][c]
print(flowers)
`,
  snake: prog`
# This part reads rows and cols.
rows, cols = map(int, input().split())

for r in range(rows):
    for c in range(cols):
        house = r * cols + c + 1
        if r % 2 == 1:
            house = r * cols + (cols - c)
        print(house, end=" ")
    print()
`,
  around: prog`
# This part reads your seat, row and col, and the grid room.
row, col = map(int, input().split())
rows, cols = map(int, input().split())
room = [[int(word) for word in input().split()] for r in range(rows)]

taken = 0
for r in range(row - 1, row + 2):
    for c in range(col - 1, col + 2):
        inside = 0 <= r < rows and 0 <= c < cols
        own = r == row and c == col
        if inside and not own:
            taken += room[r][c]
print(taken)
`,
  photo: prog`
# This part reads the grid g.
rows, cols = map(int, input().split())
g = [[int(word) for word in input().split()] for r in range(rows)]

for c in range(cols):
    for r in range(rows - 1, -1, -1):
        print(g[r][c], end=" ")
    print()
`,
}
export default solutions
