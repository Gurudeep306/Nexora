import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  hills: prog`
# This part reads road.
road = [int(word) for word in input().split()]

hills = 0
for i in range(1, len(road) - 1):
    if road[i] > road[i - 1] and road[i] > road[i + 1]:
        hills += 1
print(hills)
`,
  'slot-in': prog`
# This part reads child and line.
child, *line = map(int, input().split())

at = 0
while at < len(line) and line[at] <= child:
    at += 1
line.insert(at, child)
print(*line)
`,
  counter: prog`
# This part reads digits.
digits = [int(word) for word in input().split()]

i = len(digits) - 1
while i >= 0 and digits[i] == 9:
    digits[i] = 0
    i -= 1
if i >= 0:
    digits[i] += 1
else:
    digits.insert(0, 1)
print(*digits)
`,
  'fair-cut': prog`
# This part reads pieces.
pieces = [int(word) for word in input().split()]

total = sum(pieces)
left = 0
cut = 0
for i in range(len(pieces)):
    left += pieces[i]
    if left == total - left:
        cut = i + 1
        break
print(cut if cut > 0 else "none")
`,
}
export default solutions
