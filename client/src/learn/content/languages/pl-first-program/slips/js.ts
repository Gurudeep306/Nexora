import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

const slips: PackSlips = {
  'two-lines': {
    copied: prog`
console.log("I can code");
console.log("I can code");
`,
    replaced: prog`
console.log("This is my first program");
`,
  },
  board: {
    'one-line': prog`
console.log("Train 12951 Mumbai to Delhi Platform 3");
`,
    small: prog`
console.log("train 12951");
console.log("mumbai to delhi");
console.log("platform 3");
`,
  },
  'marks-table': {
    spaces: prog`
console.log("Name    Marks");
console.log("Asha    92");
console.log("Result: \"pass\"");
`,
    'no-quotes': prog`
console.log("Name\tMarks");
console.log("Asha\t92");
console.log("Result: pass");
`,
  },
  quiet: {
    'too-much': prog`
console.log("Marks saved");
// console.log("debug: step 2");
// console.log("Goodbye");
`,
    inside: prog`
console.log("Marks saved");
console.log("// debug: step 2");
console.log("Goodbye");
`,
  },
  'fix-change': {
    'same-order': prog`
// This part reads paid, first and second.
const [paid, first, second] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log("Change:", (paid - first) + second);
`,
    one: prog`
// This part reads paid, first and second.
const [paid, first, second] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log("Change:", paid - first);
`,
  },
}
export default slips
