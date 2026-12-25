import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'every-start': prog`
text = input()
w = input()
at = text.find(w)
if at == -1:
    print("none")
while at != -1:
    print(at)
    at = text.find(w, at + 1)
`,
  'after-at': prog`
s = input()
at = s.find("@")
if at == -1:
    print("none")
else:
    print(s[at + 1:])
`,
  'sum-fields': prog`
s = input()
total = 0
for field in s.split(","):
    if field != "":
        total += int(field)
print(total)
`,
  squeeze: prog`
s = input()
parts = []
for i in range(len(s)):
    if i == 0 or s[i] != s[i - 1]:
        parts.append(s[i])
print("".join(parts))
`,
  double: prog`
s = input()
try:
    print(int(s) * 2)
except ValueError:
    print("bad")
`,
}
export default solutions
