import type { PackSlips } from '../../pack'
import { BT, prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/js'

const slips: PackSlips = {
  welcome: {
    space: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const city = lines[0];
console.log(${BT}Welcome to${'$'}{city}!${BT});
`,
    word: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const city = lines[0];
console.log("Welcome to city!");
`,
    loose: swap(solutions.welcome, ['{city}!', '{city} !']),
  },
  surname: {
    order: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const first = lines[0];
const last = lines[1];
console.log(${BT}${'$'}{first}, ${'$'}{last}${BT});
`,
    comma: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const first = lines[0];
const last = lines[1];
console.log(${BT}${'$'}{last} , ${'$'}{first}${BT});
`,
    tight: swap(solutions.surname, ['}, ', '},']),
  },
  area: {
    sum: prog`
const [width, height] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log(width + height);
`,
    square: prog`
const [width, height] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log(width * width);
`,
  },
  column: {
    narrow: prog`
// This part reads a, b and c.
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(String(a).padStart(4));
console.log(String(b).padStart(4));
console.log(String(c).padStart(4));
`,
    left: prog`
// This part reads a, b and c.
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(String(a).padEnd(5));
console.log(String(b).padEnd(5));
console.log(String(c).padEnd(5));
`,
  },
  three: {
    two: prog`
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log(a + b);
`,
    average: prog`
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log((a + b + c) / 3);
`,
  },
}
export default slips
