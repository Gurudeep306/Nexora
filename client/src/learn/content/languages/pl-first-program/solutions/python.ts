import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'two-lines': prog`
print("I can code")
print("This is my first program")
`,
  board: prog`
print("Train 12951")
print("Mumbai to Delhi")
print("Platform 3")
`,
  'marks-table': prog`
print("Name\tMarks")
print("Asha\t92")
print("Result: \"pass\"")
`,
  quiet: prog`
print("Marks saved")
# print("debug: step 2")
print("Goodbye")
`,
  'fix-change': prog`
# This part reads paid, first and second.
paid, first, second = map(int, input().split())

print("Change:", paid - (first + second))
`,
}
export default solutions
