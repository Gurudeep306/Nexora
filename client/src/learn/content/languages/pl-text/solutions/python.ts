import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
d = "7"
print(int(d) * 2)
`,
  room: prog`
s = "नमस्ते"
left = 20 - len(s.encode())
print(s, left)
`,
  quoted: prog`
print("\"C:\\temp\"")
`,
  report: prog`
name = "Asha"
right = 37
total = 40
print(f"{name} scored {right} of {total}")
`,
  cut: prog`
s = "cat"
print(s.replace("a", "u"))
`,
}
export default solutions
