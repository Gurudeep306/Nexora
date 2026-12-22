import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { read } from '../in/python'

const solutions: PackSolutions = {
  'col-sums':
    read +
    prog`
for c in range(cols):
    total = 0
    for r in range(rows):
        total += g[r][c]
    print(total)
`,
  reshape: prog`
width, *xs = [int(w) for w in input().split()]
for i, x in enumerate(xs):
    print(x, end=" ")
    if (i + 1) % width == 0:
        print()
`,
  peak:
    read +
    prog`
br = bc = 0
for r in range(rows):
    for c in range(cols):
        if g[r][c] > g[br][bc]:
            br, bc = r, c
print(br, bc)
`,
}
export default solutions
