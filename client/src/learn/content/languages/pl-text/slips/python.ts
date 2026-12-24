import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/python'

const slips: PackSlips = {
  twice: {
    code: prog`
# This part reads d.
d = input()

print(2 * ord(d))
`,
    once: prog`
# This part reads d.
d = input()

print(int(d))
`,
    glued: prog`
# This part reads d.
d = input()

print(d + d)
`,
  },
  room: {
    letters: prog`
# This part reads s.
s = input()

left = 20 - len(s)
print(s, left)
`,
    used: prog`
# This part reads s.
s = input()

left = len(s.encode())
print(s, left)
`,
    below: prog`
# This part reads s.
s = input()

left = len(s.encode()) - 20
print(s, left)
`,
  },
  quoted: {
    bare: prog`
# This part reads name.
name = input()

print(f"C:\\{name}")
`,
    joined: prog`
# This part reads name.
name = input()

print(f"\"C:{name}\"")
`,
    slash: swap(solutions.quoted, ['C:\\\\', 'C:/']),
    two: swap(solutions.quoted, ['C:\\\\', 'C:\\\\\\\\']),
  },
  report: {
    glued: prog`
# This part reads name, right and total.
name, right, total = input().split()

print(f"{name}scored{right}of{total}")
`,
    swapped: prog`
# This part reads name, right and total.
name, right, total = input().split()

print(f"{name} scored {total} of {right}")
`,
  },
  hat: {
    kept: prog`
# This part reads s.
s = input()

print("h" + s)
`,
    second: prog`
# This part reads s.
s = input()

print(s[:1] + "h" + s[2:])
`,
  },
}
export default slips
