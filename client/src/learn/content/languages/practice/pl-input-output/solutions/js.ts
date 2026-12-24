import type { PackSolutions } from '../../../pack'
import { BT, prog } from '../../../prog'

const solutions: PackSolutions = {
  'price-tag': prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const item = lines[0];

const price = lines[1];
console.log(${BT}${'$'}{item} costs ${'$'}{price} rupees${BT});
`,
  date: prog`
const [day, month, year] = require("fs").readFileSync(0, "utf8").trim().split(" ");
console.log(${BT}${'$'}{day}/${'$'}{month}/${'$'}{year}${BT});
`,
  plates: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const [price, plates] = lines[1].split(" ").map(Number);
console.log(${BT}${'$'}{lines[0]}: ${'$'}{(price * plates).toFixed(2)}${BT});
`,
  tickets: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const [tickets, price] = lines[0].split(" ").map(Number);
console.log(lines[1]);
console.log("Total:" + String(tickets * price).padStart(7));
`,
}
export default solutions
