import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/python'

const slips: PackSlips = {
  welcome: {
    space: prog`
city = input()
print(f"Welcome to{city}!")
`,
    word: prog`
city = input()
print("Welcome to city!")
`,
    loose: swap(solutions.welcome, ['{city}!', '{city} !']),
  },
  surname: {
    order: prog`
first = input()
last = input()
print(f"{first}, {last}")
`,
    comma: prog`
first = input()
last = input()
print(f"{last} , {first}")
`,
    tight: swap(solutions.surname, ['}, {', '},{']),
  },
  area: {
    sum: prog`
width, height = map(int, input().split())
print(width + height)
`,
    square: prog`
width, height = map(int, input().split())
print(width * width)
`,
  },
  column: {
    narrow: prog`
# This part reads a, b and c.
a, b, c = map(int, input().split())

print(f"{a:4}")
print(f"{b:4}")
print(f"{c:4}")
`,
    left: prog`
# This part reads a, b and c.
a, b, c = map(int, input().split())

print(f"{a:<5}")
print(f"{b:<5}")
print(f"{c:<5}")
`,
  },
  three: {
    two: prog`
import sys

a, b, c = map(int, sys.stdin.read().split())
print(a + b)
`,
    average: prog`
import sys

a, b, c = map(int, sys.stdin.read().split())
print((a + b + c) // 3)
`,
  },
}
export default slips
