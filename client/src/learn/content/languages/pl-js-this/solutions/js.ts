import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  chain: prog`
const fs = require("fs");
const [a, b] = fs.readFileSync(0, "utf8").split(" ").map(Number);

const calc = {
  value: 0,
  start(n) {
    this.value = n;
    return this;
  },
  add(n) {
    this.value += n;
    return this;
  },
  times(n) {
    this.value *= n;
    return this;
  },
};

console.log(calc.start(a).add(b).times(2).value);
console.log(calc.start(b).times(a).value);
`,
  tie: prog`
const fs = require("fs");
const [a, b] = fs.readFileSync(0, "utf8").split(" ").map(Number);

function tie(f, obj) {
  return (...args) => f.call(obj, ...args);
}

const scale = {
  factor: 3,
  times(x, y) { return (x + y) * this.factor; },
};
const f = tie(scale.times, scale);
console.log(f(a, b));
scale.factor = 10;
console.log(f(a, b));
`,
  bill: prog`
const fs = require("fs");
const words = fs.readFileSync(0, "utf8").trim().split(" ");

const menu = {
  prices: { tea: 10, cake: 40 },
  tip: 5,
  bill(words) {
    return words
      .filter((w) => w in this.prices)
      .reduce((sum, w) => sum + this.prices[w] + this.tip, 0);
  },
};
console.log(menu.bill(words));
`,
  button: prog`
const fs = require("fs");
const words = fs.readFileSync(0, "utf8").trim().split(" ");

const button = {
  label: "OK",
  handlers: [],
  on(f) {
    this.handlers.push(f);
  },
  click(x) {
    for (const f of this.handlers) f.call(this, x);
  },
};

button.on(function (x) { console.log(this.label, x); });
button.on((x) => console.log("saw", x));
for (const w of words) button.click(w);
`,
}
export default solutions
