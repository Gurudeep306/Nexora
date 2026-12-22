import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
let apples = 7;
console.log(apples);
apples = apples + 5;
console.log(apples);
`,
  rotate: prog`
let a = 1;
let b = 2;
let c = 3;
const temp = a;
a = b;
b = c;
c = temp;
console.log(a, b, c);
`,
  'half-rupee': prog`
const price = 99.5;
console.log(price);
`,
  'bigger-bus': prog`
const SEATS = 50;
console.log(SEATS);
console.log(SEATS * 2);
console.log(SEATS * 7);
`,
  room: prog`
const length = 12;
const width = 5;
console.log(length * width);
console.log(2 * (length + width));
`,
}
export default solutions
