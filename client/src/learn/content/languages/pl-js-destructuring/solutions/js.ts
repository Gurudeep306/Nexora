import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  route: prog`
const fs = require("fs");
const stops = fs.readFileSync(0, "utf8").trim().split(" ");

const [from, ...others] = stops;
const to = others.pop();
console.log(from);
console.log(to);
console.log(others.join(", ") || "direct");
`,
  label: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

for (const line of lines) {
  const parcel = JSON.parse(line);
  const { name, address: { city = "Pune" } = {} } = parcel;
  console.log(name + ", " + city);
}
`,
  cart: prog`
const fs = require("fs");
const name = fs.readFileSync(0, "utf8").trim();

function add(cart, name) {
  if (!cart.some((item) => item.name === name)) {
    return [...cart, { name, qty: 1 }];
  }
  return cart.map((item) =>
    item.name === name ? { ...item, qty: item.qty + 1 } : item,
  );
}

const cart = [{ name: "tea", qty: 1 }, { name: "milk", qty: 1 }];
const next = add(cart, name);
const show = (c) => c.map((x) => x.name + " " + x.qty).join(", ");
console.log(show(next));
console.log("before:", show(cart));
`,
  line: prog`
const fs = require("fs");
const n = Number(fs.readFileSync(0, "utf8"));

function line(length, { char = "-", ends = "" } = {}) {
  return ends + char.repeat(length) + ends;
}

console.log(line(n));
console.log(line(n, { char: "=" }));
console.log(line(n, { ends: "|" }));
console.log(line(n, { ends: "+", char: "*" }));
`,
}
export default solutions
