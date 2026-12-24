import type { PackSlips } from '../../pack'
import { BT, prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/js'

const slips: PackSlips = {
  twice: {
    code: prog`
// This part reads d.
const d = require("fs").readFileSync(0, "utf8").trim();

console.log(2 * d.charCodeAt(0));
`,
    once: prog`
// This part reads d.
const d = require("fs").readFileSync(0, "utf8").trim();

console.log(Number(d));
`,
    glued: prog`
// This part reads d.
const d = require("fs").readFileSync(0, "utf8").trim();

console.log(d + d);
`,
  },
  room: {
    letters: prog`
// This part reads s.
const s = require("fs").readFileSync(0, "utf8").trim();

const left = 20 - s.length;
console.log(s, left);
`,
    used: prog`
// This part reads s.
const s = require("fs").readFileSync(0, "utf8").trim();

const left = new TextEncoder().encode(s).length;
console.log(s, left);
`,
    below: prog`
// This part reads s.
const s = require("fs").readFileSync(0, "utf8").trim();

const left = new TextEncoder().encode(s).length - 20;
console.log(s, left);
`,
  },
  quoted: {
    bare: prog`
// This part reads name.
const name = require("fs").readFileSync(0, "utf8").trim();

console.log(${BT}C:\\${'$'}{name}${BT});
`,
    joined: prog`
// This part reads name.
const name = require("fs").readFileSync(0, "utf8").trim();

console.log(${BT}"C:${'$'}{name}"${BT});
`,
    slash: swap(solutions.quoted, ['C:\\\\', 'C:/']),
    two: swap(solutions.quoted, ['C:\\\\', 'C:\\\\\\\\']),
  },
  report: {
    glued: prog`
// This part reads name, right and total.
const [name, right, total] = require("fs").readFileSync(0, "utf8").trim().split(" ");

console.log(${BT}${'$'}{name}scored${'$'}{right}of${'$'}{total}${BT});
`,
    swapped: prog`
// This part reads name, right and total.
const [name, right, total] = require("fs").readFileSync(0, "utf8").trim().split(" ");

console.log(${BT}${'$'}{name} scored ${'$'}{total} of ${'$'}{right}${BT});
`,
  },
  hat: {
    kept: prog`
// This part reads s.
const s = require("fs").readFileSync(0, "utf8").trim();

console.log("h" + s);
`,
    second: prog`
// This part reads s.
const s = require("fs").readFileSync(0, "utf8").trim();

console.log(s.slice(0, 1) + "h" + s.slice(2));
`,
  },
}
export default slips
