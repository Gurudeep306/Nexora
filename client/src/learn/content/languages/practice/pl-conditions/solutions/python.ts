import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pool: prog`
# This part reads hour.
hour = int(input())

open = (hour >= 6 and hour < 10) or (hour >= 16 and hour < 20)
print("yes" if open else "no")
`,
  ride: prog`
# This part reads height, age and parent.
height, age, parent = map(int, input().split())

may = (height >= 120 or parent == 1) and age >= 4
print("yes" if may else "no")
`,
  sweets: prog`
# This part reads sweets and children.
sweets, children = map(int, input().split())

fair = children > 0 and sweets % children == 0
print("yes" if fair else "no")
`,
  meetings: prog`
# This part reads start1, end1, start2 and end2.
start1, end1, start2, end2 = map(int, input().split())

overlap = start1 < end2 and start2 < end1
print("yes" if overlap else "no")
`,
}
export default solutions
