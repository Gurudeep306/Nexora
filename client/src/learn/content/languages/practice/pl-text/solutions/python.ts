import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  initials: prog`
# This part reads first and last.
first, last = input().split()

print(f"{first[0]}. {last[0]}.")
`,
  seat: prog`
# This part reads row and seat.
row, seat = map(int, input().split())

letter = chr(ord("A") + row - 1)
print(f"{letter}{seat}")
`,
  'check-digit': prog`
# This part reads code.
code = input()

total = int(code[0]) + int(code[1]) + int(code[2])
print(total % 10)
`,
  hidden: prog`
# This part reads code.
code = input()

print(f"{code[0]}{code[1]}***{code[-2]}{code[-1]}")
`,
}
export default solutions
