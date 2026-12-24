import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'digits-back': prog`
# This part reads n.
n = int(input())

print(n % 10)
n = n // 10
while n > 0:
    print(n % 10)
    n = n // 10
`,
  rain: prog`
# This part reads rain.
rain = [int(word) for word in input().split()]

total = 0
wet = 0
for mm in rain:
    total += mm
    if mm > 0:
        wet += 1
print(total, wet)
`,
  over: prog`
# This part reads balls.
balls = [int(word) for word in input().split()]

runs = 0
wickets = 0
for ball in balls:
    if ball == -1:
        wickets += 1
    else:
        runs += ball
print(f"{runs}/{wickets}")
`,
  'runner-up': prog`
# This part reads scores.
scores = [int(word) for word in input().split()]

highest = scores[0]
for score in scores:
    if score > highest:
        highest = score
second = 0
found = False
for score in scores:
    if score < highest and (not found or score > second):
        second = score
        found = True
if found:
    print(second)
else:
    print("none")
`,
}
export default solutions
