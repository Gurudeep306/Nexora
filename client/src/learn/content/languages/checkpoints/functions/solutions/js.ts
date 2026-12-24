import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const READ = 'const lines = '
const energy = prog`
function energy(units) {
  if (units <= 100) return units * 3;
  if (units <= 300) return 300 + (units - 100) * 5;
  return 1300 + (units - 300) * 8;
}

const lines = require("fs").readFileSync(0, "utf8").split("\n");
const units = Number(lines[0]);
console.log("Energy: " + energy(units));
`
const total = swap(energy, [READ, `function fixed(kind) {
  if (kind === "shop") return 120;
  return 50;
}

${READ}`], ['Number(lines[0]);\n', 'Number(lines[0]);\nconst kind = lines[1];\n']) + `const total = energy(units) + fixed(kind);
console.log("Fixed: " + fixed(kind));
console.log("Total: " + total);
`
const late = swap(total, [READ, `function late(amount, months) {
  if (months === 0) return amount;
  return late(amount + Math.trunc(amount * 2 / 100), months - 1);
}

${READ}`], ['const kind = lines[1];\n', 'const kind = lines[1];\nconst months = Number(lines[2]);\n']) + `const amount = late(total, months);
console.log("After " + months + " months: " + amount);
`
const offer = swap(late, [READ, `function hundredOff(amount) {
  return amount - 100;
}

function tenthOff(amount) {
  return amount - Math.trunc(amount / 10);
}

function cheaper(amount, first, second) {
  return Math.min(first(amount), second(amount));
}

${READ}`]) + `console.log("To pay: " + cheaper(amount, hundredOff, tenthOff));
`

const solutions: PackSolutions = {
  energy,
  total,
  late,
  offer,
  tiles: prog`
function tile(a, b) {
  if (b === 0) return a;
  return tile(b, a % b);
}

const [w, h] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log(tile(w, h));
`,
  repair: prog`
function repair(xs) {
  for (let i = 1; i < xs.length; i++) {
    if (xs[i] === -1) xs[i] = xs[i - 1];
  }
}

const readings = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
repair(readings);
console.log(readings.join(" "));
`,
}
export default solutions
