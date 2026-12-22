import type { PackSolutions } from '../../pack'
import { BT, prog } from '../../prog'

/** if, else and switch: the tasks solved in JavaScript. */
const solutions: PackSolutions = {
  result: prog`
const marks = Number(require("fs").readFileSync(0, "utf8"));
if (marks >= 40) {
  console.log("pass");
} else {
  console.log(${BT}needs ${'$'}{40 - marks} more${BT});
}
`,
  fare: prog`
const age = Number(require("fs").readFileSync(0, "utf8"));
if (age < 5) {
  console.log("0");
} else if (age < 18) {
  console.log("10");
} else if (age < 60) {
  console.log("20");
} else {
  console.log("10");
}
`,
  days: prog`
const day = Number(require("fs").readFileSync(0, "utf8"));
switch (day) {
  case 1:
  case 2:
  case 3:
  case 4:
  case 5:
    console.log("weekday");
    break;
  case 6:
  case 7:
    console.log("weekend");
    break;
  default:
    console.log("no such day");
}
`,
  bigger: prog`
const [a, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
const bigger = a > b ? a : b;
console.log(bigger);
`,
  door: prog`
const [ticket, age] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
if (ticket === 1) {
  if (age >= 18) {
    console.log("come in");
  } else {
    console.log("too young");
  }
} else {
  console.log("buy a ticket");
}
`,
}
export default solutions
