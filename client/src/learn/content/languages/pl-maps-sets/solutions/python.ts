import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'phone-book': prog`
n = int(input())
book = {}
for _ in range(n):
    name, number = input().split()
    book[name] = number
print(book.get(input(), "none"))
`,
  'no-repeats': prog`
xs = [int(w) for w in input().split()]
seen = set()
for x in xs:
    if x not in seen:
        print(x)
        seen.add(x)
`,
  anagram: prog`
a, b = input().split()
count = {}
for c in a:
    count[c] = count.get(c, 0) + 1
for c in b:
    count[c] = count.get(c, 0) - 1
print("yes" if all(n == 0 for n in count.values()) else "no")
`,
  'word-count': prog`
words = input().split()
count = {}
for w in words:
    count[w] = count.get(w, 0) + 1
for w in sorted(count):
    print(w, count[w])
`,
  walk: prog`
moves = input()
x, y = 0, 0
seen = {(0, 0)}
for m in moves:
    if m == "L":
        x -= 1
    elif m == "R":
        x += 1
    elif m == "U":
        y += 1
    else:
        y -= 1
    seen.add((x, y))
print(len(seen))
`,
}
export default solutions
