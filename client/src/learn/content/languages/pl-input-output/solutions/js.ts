import type { PackSolutions } from '../../pack'
import { BT, prog } from '../../prog'

const solutions: PackSolutions = {
  welcome: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const city = lines[0];
console.log(${BT}Welcome to ${'$'}{city}!${BT});
`,
  surname: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const first = lines[0];
const last = lines[1];
console.log(${BT}${'$'}{last}, ${'$'}{first}${BT});
`,
  area: prog`
const [width, height] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log(width * height);
`,
  column: prog`
// This part reads a, b and c.
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(String(a).padStart(5));
console.log(String(b).padStart(5));
console.log(String(c).padStart(5));
`,
  three: prog`
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log(a + b + c);
`,
}
export default solutions
