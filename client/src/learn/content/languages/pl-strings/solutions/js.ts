import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { read } from '../in/js'

const solutions: PackSolutions = {
  'every-start': prog`
const [text, w] = require("fs").readFileSync(0, "utf8").split("\n");
let at = text.indexOf(w);
if (at === -1) {
  console.log("none");
}
while (at !== -1) {
  console.log(at);
  at = text.indexOf(w, at + 1);
}
`,
  'after-at':
    read +
    prog`
const at = s.indexOf("@");
if (at === -1) {
  console.log("none");
} else {
  console.log(s.slice(at + 1));
}
`,
  'sum-fields':
    read +
    prog`
let total = 0;
for (const field of s.split(",")) {
  total += Number(field);    // Number("") is 0
}
console.log(total);
`,
  squeeze:
    read +
    prog`
const parts = [];
for (let i = 0; i < s.length; i++) {
  if (i === 0 || s[i] !== s[i - 1]) {
    parts.push(s[i]);
  }
}
console.log(parts.join(""));
`,
  double:
    read +
    prog`
const n = Number(s);
if (s === "" || !Number.isInteger(n)) {
  console.log("bad");
} else {
  console.log(n * 2);
}
`,
}
export default solutions
