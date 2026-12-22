import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
const seconds = 36500 * 24 * 60 * 60;
console.log(seconds);
`,
  hours: prog`
const minutes = 500;
console.log(Math.trunc(minutes / 60), minutes % 60);
`,
  average: prog`
const a = 70;
const b = 85;
const c = 92;
console.log(((a + b + c) / 3).toFixed(1));
`,
  'two-orders': prog`
const price = 40;
const delivery = 25;
console.log((price * 3 + delivery) * 2);
`,
  percent: prog`
const right = 45;
const total = 60;
console.log(Math.trunc(right * 100 / total));
`,
}
export default solutions
