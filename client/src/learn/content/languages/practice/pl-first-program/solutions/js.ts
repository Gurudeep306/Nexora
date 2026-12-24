import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rangoli: prog`
console.log("  *");
console.log(" ***");
console.log("*****");
console.log(" ***");
console.log("  *");
`,
  'one-line': prog`
process.stdout.write("Pune");
process.stdout.write(" -> Mumbai");
console.log(" -> Goa");
`,
  'clean-up': prog`
// console.log("test 123");
console.log("1. Mumbai");
console.log("2. Nashik");
console.log("3. Nagpur");
`,
  program: prog`
console.log("if rain:");
console.log("\tprint(\"Take an umbrella\")");
console.log("print(\"Go\")");
`,
}
export default solutions
