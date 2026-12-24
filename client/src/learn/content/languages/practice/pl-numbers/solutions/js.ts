import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  clock: prog`
// This part reads hour and passed.
const [hour, passed] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log((hour + passed) % 24);
`,
  sale: prog`
// This part reads price and percent.
const [price, percent] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log((price * (100 - percent) / 100).toFixed(2));
`,
  speed: prog`
// This part reads km, hours and minutes.
const [km, hours, minutes] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const time = hours + minutes / 60;
console.log((km / time).toFixed(1));
`,
  'night-train': prog`
// This part reads h1, m1, h2 and m2.
const [h1, m1, h2, m2] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const start = h1 * 60 + m1;
const end = h2 * 60 + m2;
const minutes = (end - start + 1440) % 1440;
console.log(Math.floor(minutes / 60), minutes % 60);
`,
}
export default solutions
