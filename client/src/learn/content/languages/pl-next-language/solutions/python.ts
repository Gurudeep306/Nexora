import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  share: prog`
a, b = map(int, input().split())
hour, shift = map(int, input().split())
print("each", a // b)
print(f"exact {a / b:.1f}")
print("clock", (hour + shift) % 24)
`,
  marks: prog`
marks = list(map(int, input().split()))
ranked = sorted(marks)
print("first", marks[0])
print(f"middle {(ranked[1] + ranked[2]) / 2:.1f}")
print("highest", ranked[3])
`,
  words: prog`
a, b = input().split()
print("same", "yes" if a == b else "no")
print("letters", len(a))
`,
  stock: prog`
import sys

stock = {}
for line in sys.stdin:
    words = line.split()
    if words[0] == "put":
        stock[words[1]] = int(words[2])
    elif words[1] in stock:
        print(stock[words[1]])
    else:
        print("none")
`,
}
export default solutions
