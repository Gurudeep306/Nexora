import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  bus: {
    forgot: prog`
// This part reads people, off and on.
let [people, off, on] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(people - off);
console.log(people + on);
`,
    turned: prog`
// This part reads people, off and on.
let [people, off, on] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

people = people + on;
console.log(people);
people = people - off;
console.log(people);
`,
  },
  delivery: {
    once: swap(s.delivery, ['one + one', 'one + price']),
    late: swap(s.delivery, ['console.log(one);', 'console.log(price);'], ['one + one', 'one']),
  },
  six: {
    space: swap(s.six, ['Before:\\t', 'Before: '], ['After:\\t', 'After: ']),
    same: swap(s.six, ['runs = runs + 6;\n', '']),
  },
  'last-two': {
    same: prog`
// This part reads a and b.
let [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(a + b);
console.log(a + b);
console.log(a + b);
`,
    early: prog`
// This part reads a and b.
let [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

a = b;
b = a + b;
console.log(b);
a = b;
b = a + b;
console.log(b);
a = b;
b = a + b;
console.log(b);
`,
  },
}
export default slips
