import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pool: prog`
// This part reads hour.
const hour = Number(require("fs").readFileSync(0, "utf8"));

const open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);
console.log(open ? "yes" : "no");
`,
  ride: prog`
// This part reads height, age and parent.
const [height, age, parent] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const may = (height >= 120 || parent === 1) && age >= 4;
console.log(may ? "yes" : "no");
`,
  sweets: prog`
// This part reads sweets and children.
const [sweets, children] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const fair = children > 0 && sweets % children === 0;
console.log(fair ? "yes" : "no");
`,
  meetings: prog`
// This part reads start1, end1, start2 and end2.
const [start1, end1, start2, end2] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const overlap = start1 < end2 && start2 < end1;
console.log(overlap ? "yes" : "no");
`,
}
export default solutions
