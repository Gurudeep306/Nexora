import type { PackSolutions } from '../../../pack'
import { BT, prog } from '../../../prog'

const solutions: PackSolutions = {
  'number-rows': prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= r; c++) {
    process.stdout.write(${BT}${'$'}{r}${BT});
  }
  console.log();
}
`,
  cross: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    if (r === c || r + c === n + 1) {
      process.stdout.write("*");
    } else {
      process.stdout.write(".");
    }
  }
  console.log();
}
`,
  bars: prog`
// This part reads sold.
const sold = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (const books of sold) {
  process.stdout.write(${BT}${'$'}{books} ${BT});
  for (let k = 0; k < books; k++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
  calendar: prog`
// This part reads first and days.
const [first, days] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (let blank = 1; blank < first; blank++) {
  process.stdout.write("   ");
}
for (let day = 1; day <= days; day++) {
  process.stdout.write(${BT}${'$'}{String(day).padStart(3)}${BT});
  if ((day + first - 1) % 7 === 0 || day === days) {
    console.log();
  }
}
`,
}
export default solutions
