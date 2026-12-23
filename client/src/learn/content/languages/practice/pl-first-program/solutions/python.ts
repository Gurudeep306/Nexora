import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rangoli: prog`
print("  *")
print(" ***")
print("*****")
print(" ***")
print("  *")
`,
  'one-line': prog`
print("Pune", end="")
print(" -> Mumbai", end="")
print(" -> Goa")
`,
  'clean-up': prog`
# print("test 123")
print("1. Mumbai")
print("2. Nashik")
print("3. Nagpur")
`,
  program: prog`
print("if rain:")
print("\tprint(\"Take an umbrella\")")
print("print(\"Go\")")
`,
}
export default solutions
