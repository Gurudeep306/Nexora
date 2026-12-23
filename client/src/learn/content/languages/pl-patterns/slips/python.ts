import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Patterns: the wrong programs each task has a reply for, in Python. Only the checker reads them. */
const slips: PackSlips = {
  rect: {
    swapped: prog`
rows, cols = map(int, input().split())
for r in range(1, cols + 1):
    for c in range(1, rows + 1):
        print("*", end="")
    print()
`,
    each: prog`
rows, cols = map(int, input().split())
for r in range(1, rows + 1):
    for c in range(1, cols + 1):
        print("*", end="")
        print()
`,
    short: prog`
rows, cols = map(int, input().split())
for r in range(1, rows):
    for c in range(1, cols):
        print("*", end="")
    print()
`,
  },
  down: {
    less: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n - r + 1):
        print("*", end="")
    print()
`,
    square: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n + 1):
        print("*", end="")
    print()
`,
  },
  pyramid: {
    even: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n - r + 1):
        print(" ", end="")
    for c in range(1, 2 * r + 1):
        print("*", end="")
    print()
`,
    slope: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, r + 1):
        print(" ", end="")
    for c in range(1, 2 * r):
        print("*", end="")
    print()
`,
    narrow: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n - r + 1):
        print(" ", end="")
    for c in range(1, r + 1):
        print("*", end="")
    print()
`,
  },
  table: {
    plus: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n + 1):
        print(f"{r + c:4}", end="")
    print()
`,
    width: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n + 1):
        print(f"{r * c} ", end="")
    print()
`,
    row: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n + 1):
        print(f"{r:4}", end="")
    print()
`,
  },
  frame: {
    corners: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n + 1):
        if (r == 1 or r == n) and (c == 1 or c == n):
            print("*", end="")
        else:
            print(" ", end="")
    print()
`,
    hole: prog`
n = int(input())
for r in range(1, n + 1):
    for c in range(1, n + 1):
        if r == 1 or r == n or c == 1 or c == n:
            print("*", end="")
    print()
`,
  },
}
export default slips
