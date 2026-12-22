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
print(f"{5:5}")
print(f"{50:5}")
print(f"{500:5}")
`,
  three: prog`
import sys

a, b, c = map(int, sys.stdin.read().split())
print(a + b + c)
`,
}
export default solutions
