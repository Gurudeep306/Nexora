import type { PackSolutions } from '../../pack'
import { BT, prog } from '../../prog'

/** Nested loops and patterns: the tasks solved in JavaScript. */
const solutions: PackSolutions = {
  rect: prog`
const [rows, cols] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
for (let r = 1; r <= rows; r++) {
  for (let c = 1; c <= cols; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
  down: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n - r + 1; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
  pyramid: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n - r; c++) {
    process.stdout.write(" ");
  }
  for (let c = 1; c <= 2 * r - 1; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
  table: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    process.stdout.write(${BT}${'$'}{String(r * c).padStart(4)}${BT});
  }
  console.log();
}
`,
  frame: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    if (r === 1 || r === n || c === 1 || c === n) {
      process.stdout.write("*");
    } else {
      process.stdout.write(" ");
    }
  }
  console.log();
}
`,
}
export default solutions
