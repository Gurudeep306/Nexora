import type { PackSlips } from '../../pack'
import { BT, prog } from '../../prog'

/** if, else and switch: the wrong programs each task has a reply for, in JavaScript. Only the checker reads them. */
const slips: PackSlips = {
  result: {
    edge: prog`
const marks = Number(require("fs").readFileSync(0, "utf8"));
if (marks > 40) {
  console.log("pass");
} else {
  console.log(${BT}needs ${'$'}{40 - marks} more${BT});
}
`,
    minus: prog`
const marks = Number(require("fs").readFileSync(0, "utf8"));
if (marks >= 40) {
  console.log("pass");
} else {
  console.log(${BT}needs ${'$'}{marks - 40} more${BT});
}
`,
    both: prog`
const marks = Number(require("fs").readFileSync(0, "utf8"));
if (marks >= 40) {
  console.log("pass");
}
console.log(${BT}needs ${'$'}{40 - marks} more${BT});
`,
  },
  fare: {
    order: prog`
const age = Number(require("fs").readFileSync(0, "utf8"));
if (age < 60) {
  console.log("20");
} else if (age < 18) {
  console.log("10");
} else if (age < 5) {
  console.log("0");
} else {
  console.log("10");
}
`,
    apart: prog`
const age = Number(require("fs").readFileSync(0, "utf8"));
if (age < 5) {
  console.log("0");
}
if (age < 18) {
  console.log("10");
}
if (age < 60) {
  console.log("20");
} else {
  console.log("10");
}
`,
  },
  days: {
    six: prog`
const day = Number(require("fs").readFileSync(0, "utf8"));
switch (day) {
  case 1:
  case 2:
  case 3:
  case 4:
  case 5:
  case 6:
    console.log("weekday");
    break;
  case 7:
    console.log("weekend");
    break;
  default:
    console.log("no such day");
}
`,
    below: prog`
const day = Number(require("fs").readFileSync(0, "utf8"));
if (day < 6) {
  console.log("weekday");
} else if (day < 8) {
  console.log("weekend");
} else {
  console.log("no such day");
}
`,
  },
  bigger: {
    smaller: prog`
const [a, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
const bigger = a < b ? a : b;
console.log(bigger);
`,
    zero: prog`
const [a, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
const bigger = a > 0 ? a : b;
console.log(bigger);
`,
    tie: prog`
const [a, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
if (a > b) console.log(a);
if (b > a) console.log(b);
`,
  },
  door: {
    age: prog`
const [ticket, age] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
if (age < 18) {
  console.log("too young");
} else if (ticket === 1) {
  console.log("come in");
} else {
  console.log("buy a ticket");
}
`,
    edge: prog`
const [ticket, age] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
if (ticket === 1) {
  if (age > 18) {
    console.log("come in");
  } else {
    console.log("too young");
  }
} else {
  console.log("buy a ticket");
}
`,
  },
}
export default slips
