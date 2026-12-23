import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  message: prog`
const [, ...names] = require("fs").readFileSync(0, "utf8").trim().split("\n");
const students = [{ name: "Asha", mark: 82 }, { name: "Ravi", mark: 74 }, { name: "Meena", mark: 91 }];

function find(name) {
  for (const s of students) if (s.name === name) return s;
  return undefined;
}

for (const name of names) {
  const s = find(name.trim());
  console.log(s === undefined ? "unknown" : s.mark);
}
`,
  repeat: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");

function smallest(xs) {
  let best = xs[0];
  for (const x of xs) {
    if (x < best) best = x;
  }
  return best;
}

console.log(smallest(line.split(" ").map(Number)));
`,
  look: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");

function streak(marks) {
  let run = 0;
  let best = 0;
  for (const m of marks) {
    if (m >= 40) {
      run++;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }
  return best;
}

console.log(streak(line.split(" ").map(Number)));
`,
  halve: prog`
const [count, price] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

function subtotal(count, price) {
  return count * price;
}

function discount(amount) {
  if (amount >= 100) return amount - amount / 10;
  return amount;
}

function delivery(amount) {
  if (amount >= 200) return amount;
  return amount + 20;
}

console.log(delivery(discount(subtotal(count, price))));
`,
  tests: prog`
const age = Number(require("fs").readFileSync(0, "utf8"));

function price(age) {
  if (age < 5) return 0;
  if (age < 18) return 50;
  if (age < 65) return 100;
  return 70;
}

console.log(price(age));
`,
}
export default solutions
