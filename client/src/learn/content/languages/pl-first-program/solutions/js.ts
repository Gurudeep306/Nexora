import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'two-lines': prog`
console.log("I can code");
console.log("This is my first program");
`,
  board: prog`
console.log("Train 12951");
console.log("Mumbai to Delhi");
console.log("Platform 3");
`,
  'marks-table': prog`
console.log("Name\tMarks");
console.log("Asha\t92");
console.log("Result: \"pass\"");
`,
  quiet: prog`
console.log("Marks saved");
// console.log("debug: step 2");
console.log("Goodbye");
`,
  'fix-change': prog`
// This part reads paid, first and second.
const [paid, first, second] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log("Change:", paid - (first + second));
`,
}
export default solutions
