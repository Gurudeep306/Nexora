import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  welcome: prog`
city = input()
print(f"Welcome to {city}!")
`,
  surname: prog`
first = input()
last = input()
print(f"{last}, {first}")
`,
  area: prog`
width, height = map(int, input().split())
print(width * height)
`,
  column: prog`
# This part reads a, b and c.
a, b, c = map(int, input().split())

print(f"{a:5}")
print(f"{b:5}")
print(f"{c:5}")
`,
  three: prog`
import sys

a, b, c = map(int, sys.stdin.read().split())
print(a + b + c)
`,
}
export default solutions
