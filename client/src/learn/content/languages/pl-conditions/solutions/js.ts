import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions: the tasks solved in JavaScript. */
const solutions: PackSolutions = {
  pass: prog`
const marks = Number(require("fs").readFileSync(0, "utf8"));
const passed = marks >= 40;
console.log(passed ? "yes" : "no");
`,
  leap: prog`
const year = Number(require("fs").readFileSync(0, "utf8"));
const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
console.log(leap ? "yes" : "no");
`,
  average: prog`
const [total, count] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
const good = count !== 0 && total / count >= 40;
console.log(good ? "yes" : "no");
`,
  digits: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
const two = n >= 10 && n <= 99;
console.log(two ? "yes" : "no");
`,
  left: prog`
const left = Number(require("fs").readFileSync(0, "utf8"));
const some = left > 0;
console.log(some ? "yes" : "no");
`,
}
export default solutions
