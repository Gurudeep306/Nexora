import type { PackSolutions } from '../../../pack'
import { BT, prog } from '../../../prog'

const solutions: PackSolutions = {
  pump: prog`
// This part reads level.
const level = Number(require("fs").readFileSync(0, "utf8"));

if (level < 20) {
  console.log("pump on");
} else if (level > 90) {
  console.log("pump off");
} else {
  console.log("wait");
}
`,
  month: prog`
// This part reads month.
const month = Number(require("fs").readFileSync(0, "utf8"));

if (month < 1 || month > 12) {
  console.log("no such month");
} else if (month === 2) {
  console.log("28");
} else if (month === 4 || month === 6 || month === 9 || month === 11) {
  console.log("30");
} else {
  console.log("31");
}
`,
  'last-bus': prog`
// This part reads hour and minute.
const [hour, minute] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const left = 21 * 60 + 30 - (hour * 60 + minute);
if (left > 0) {
  console.log(left);
} else if (left === 0) {
  console.log("now");
} else {
  console.log("gone");
}
`,
  'ride-home': prog`
// This part reads km.
const km = Number(require("fs").readFileSync(0, "utf8"));

const autoPrice = 25 * km;
let taxi = 50;
if (km > 4) {
  taxi += 12 * (km - 4);
}
if (autoPrice < taxi) {
  console.log(${BT}auto ${'$'}{autoPrice}${BT});
} else if (taxi < autoPrice) {
  console.log(${BT}taxi ${'$'}{taxi}${BT});
} else {
  console.log(${BT}same ${'$'}{taxi}${BT});
}
`,
}
export default solutions
