import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns: the tasks solved in Python. */
const solutions: PackSolutions = {
  rect: prog`
rows, cols = map(int, input().split())
for r in range(1, rows + 1):
    for c in range(1, cols + 1):
        print("*", end="")
    print()
`,
  down: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n - r + 2):
        print("*", end="")
    print()
`,
  pyramid: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n - r + 1):
        print(" ", end="")
    for c in range(1, 2 * r):
        print("*", end="")
    print()
`,
  table: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n + 1):
        print(f"{r * c:4}", end="")
    print()
`,
  frame: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n + 1):
        if r == 1 or r == n or c == 1 or c == n:
            print("*", end="")
        else:
            print(" ", end="")
    print()
`,
}
export default solutions
