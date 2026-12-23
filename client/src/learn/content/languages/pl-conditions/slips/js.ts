import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Conditions: the wrong programs each task has a reply for, in JavaScript. Only the checker reads them. */
const slips: PackSlips = {
  pass: {
    edge: prog`
const marks = Number(require("fs").readFileSync(0, "utf8"));
const passed = marks > 40;
console.log(passed ? "yes" : "no");
`,
    reversed: prog`
const marks = Number(require("fs").readFileSync(0, "utf8"));
const passed = marks < 40;
console.log(passed ? "yes" : "no");
`,
  },
  digits: {
    ends: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
const two = n > 10 && n < 99;
console.log(two ? "yes" : "no");
`,
    or: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
const two = n >= 10 || n <= 99;
console.log(two ? "yes" : "no");
`,
  },
  leap: {
    four: prog`
const year = Number(require("fs").readFileSync(0, "utf8"));
const leap = year % 4 === 0;
console.log(leap ? "yes" : "no");
`,
    century: prog`
const year = Number(require("fs").readFileSync(0, "utf8"));
const leap = year % 4 === 0 && year % 100 !== 0;
console.log(leap ? "yes" : "no");
`,
  },
  average: {
    above: prog`
const [total, count] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
const good = count !== 0 && total / count > 40;
console.log(good ? "yes" : "no");
`,
    zero: prog`
const [total, count] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
const good = count === 0 || total / count >= 40;
console.log(good ? "yes" : "no");
`,
  },
  left: {
    none: prog`
const left = Number(require("fs").readFileSync(0, "utf8"));
const some = left >= 0;
console.log(some ? "yes" : "no");
`,
    two: prog`
const left = Number(require("fs").readFileSync(0, "utf8"));
const some = left > 1;
console.log(some ? "yes" : "no");
`,
    minus: prog`
const left = Number(require("fs").readFileSync(0, "utf8"));
const some = left !== 0;
console.log(some ? "yes" : "no");
`,
  },
}
export default slips
