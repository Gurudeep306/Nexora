import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { read } from '../in/js'

const solutions: PackSolutions = {
  'col-sums':
    read +
    prog`
for (let c = 0; c < cols; c++) {
  let total = 0;
  for (let r = 0; r < rows; r++) {
    total += g[r][c];
  }
  console.log(total);
}
`,
  reshape: prog`
const [width, ...xs] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
for (let i = 0; i < xs.length; i++) {
  process.stdout.write(xs[i] + " ");
  if ((i + 1) % width === 0) console.log();
}
`,
  peak:
    read +
    prog`
let br = 0, bc = 0;
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    if (g[r][c] > g[br][bc]) {
      br = r;
      bc = c;
    }
  }
}
console.log(br, bc);
`,
}
export default solutions
