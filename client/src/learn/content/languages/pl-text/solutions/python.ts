import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
# This part reads d.
d = input()

print(int(d) * 2)
`,
  room: prog`
# This part reads s.
s = input()

left = 20 - len(s.encode())
print(s, left)
`,
  quoted: prog`
# This part reads name.
name = input()

print(f"\"C:\\{name}\"")
`,
  report: prog`
# This part reads name, right and total.
name, right, total = input().split()

print(f"{name} scored {right} of {total}")
`,
  hat: prog`
# This part reads s.
s = input()

print("h" + s[1:])
`,
}
export default solutions
