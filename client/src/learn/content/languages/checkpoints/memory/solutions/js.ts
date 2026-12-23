import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const HEAVIEST = 'function heaviest(parcels) {\n'
const load = prog`
const [count, ...lines] = require("fs").readFileSync(0, "utf8").trim().split("\n");

const parcels = [];
for (const line of lines.slice(0, Number(count))) {
  const [name, kilos] = line.split(" ");
  parcels.push({ name, kilos: Number(kilos) });
}

let total = 0;
for (const p of parcels) total += p.kilos;
console.log("Total: " + total + " kg");
console.log("Parcels:", ...parcels.map((p) => p.name));
`
const heaviest =
  swap(load, ['const parcels = [];\n', `function heaviest(parcels) {
  let best = parcels[0];
  for (const p of parcels) {
    if (p.kilos > best.kilos) best = p;
  }
  return best;
}

const parcels = [];
`]) + `
const top = heaviest(parcels);
console.log("Heaviest: " + top.name + ", " + top.kilos + " kg");
`
const scans =
  swap(
    heaviest,
    [HEAVIEST, `const Status = Object.freeze({ WAITING: "waiting", ON_THE_WAY: "on the way", DELIVERED: "delivered" });

function scan(parcel) {
  if (parcel.status === Status.WAITING) parcel.status = Status.ON_THE_WAY;
  else parcel.status = Status.DELIVERED;
}

function countOf(parcels, status) {
  return parcels.filter((p) => p.status === status).length;
}

${HEAVIEST}`],
    ['kilos: Number(kilos) }', 'kilos: Number(kilos), status: Status.WAITING }'],
  ) + `
for (const number of lines[Number(count)].split(" ")) scan(parcels[Number(number) - 1]);
const waiting = countOf(parcels, Status.WAITING);
const onTheWay = countOf(parcels, Status.ON_THE_WAY);
const delivered = countOf(parcels, Status.DELIVERED);
console.log("Waiting " + waiting + ", on the way " + onTheWay + ", delivered " + delivered);
`
const tomorrow =
  swap(scans, [HEAVIEST, `function leftOver(parcels) {
  const left = [];
  for (const p of parcels) {
    if (p.status !== Status.DELIVERED) left.push({ ...p, status: Status.WAITING });
  }
  return left;
}

${HEAVIEST}`]) + `
const left = leftOver(parcels);
console.log("Tomorrow:", ...left.map((p) => p.name));
console.log("Waiting tomorrow " + countOf(left, Status.WAITING) + ", today " + countOf(parcels, Status.WAITING));
`

const solutions: PackSolutions = {
  load,
  heaviest,
  scans,
  tomorrow,
  rises: prog`
const days = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);

const changes = [0];
for (let i = 1; i < days.length; i++) changes.push(days[i] - days[i - 1]);
console.log(...days);
console.log(...changes);
`,
  credit: prog`
const [, ...lines] = require("fs").readFileSync(0, "utf8").trim().split("\n");

function find(people, name) {
  for (const p of people) {
    if (p.name === name) return p;
  }
  const fresh = { name, owes: 0 };
  people.push(fresh);
  return fresh;
}

const people = [];
for (const line of lines) {
  const [name, amount] = line.split(" ");
  find(people, name).owes += Number(amount);
}
for (const p of people) {
  if (p.owes !== 0) console.log(p.name, p.owes);
}
`,
}
export default solutions
