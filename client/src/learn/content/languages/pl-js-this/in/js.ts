import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* this. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-this-dot': prog`
function hi() {
  return "I am " + this.name; // @run
}
const a = { name: "Ila", hi };
const b = { name: "Om", hi }; // @start
console.log({=w});         // @call
`,
    'pl-js-this-lost': prog`
"use strict";
const box = {
  n: 5,                    // @start
  show() {
    return this?.n ?? "lost"; // @run
  },
};
const f = box.show;        // @take
console.log({=c});         // @call
`,
    'pl-js-this-arrow': prog`
"use strict";
const shop = {
  tax: {=n},               // @start
  show() {                 // @call
    const a = () => this.tax; // @arrow
    function b() {
      return this === shop; // @plain
    }
    console.log(a(), b()); // @print
  },
};
shop.show();
`,
    'pl-js-this-bind': prog`
function who(x) {
  return this.name + x;    // @run
}
const a = { name: "Ila" };
const b = { name: "Om" };  // @start
const g = who.bind(a);     // @bind
console.log(
  {=c});                   // @call
`,
  },
  syntax: {
    kinds: [
      ['shop.open()', 'this is shop'],
      '\n',
      ['open()', 'no dot: this is undefined in strict mode'],
      '\n',
      ['new Shop()', 'this is the new object'],
      '\n',
      ['open.call(shop)', 'this is shop, because you say so'],
      '\n\nconst shop = {\n  name: "Tea",\n  open() { return ',
      ['this.name', 'never only name: that would be a variable'],
      '; },\n};',
    ],
    cures: [
      'setTimeout(',
      ['box.show', 'only the function: box is lost'],
      ', 100);\n\nsetTimeout(',
      ['() => box.show()', 'the dot is still there when it runs'],
      ', 100);\n\nsetTimeout(',
      ['box.show.bind(box)', 'a new function with box tied to it'],
      ', 100);',
    ],
    where: [
      'const shop = {\n  tax: 5,\n  ',
      ['all(xs) {', 'a method: the call decides this'],
      '\n    return xs.map(',
      ['(x) =>', 'inside it: uses the this of all'],
      ' x + ',
      ['this.tax', 'the tax of shop'],
      ');\n  },\n};',
    ],
    three: [
      ['f.call(o, 1, 2)', 'run f now: this is o, then the arguments'],
      '\n',
      ['f.apply(o, [1, 2])', 'the same, arguments in an array'],
      '\n\nconst g = ',
      ['f.bind(o)', 'a new function, runs nothing yet'],
      ';\n',
      ['g(1, 2)', 'this is o, wherever g is called'],
    ],
  },
  bridge: {},
  labs: {
    'last-dot': {
      code: prog`
const trip = {
  city: "Pune",
  stop: {
    city: "Goa",
    name() {
      return this.city;
    },
  },
};
console.log(trip.stop.name());
`,
      out: 'Goa\n',
    },
    strict: {
      code: prog`
"use strict";
const shop = {
  say() {
    return this === shop;
  },
};
const say = shop.say;
console.log(shop.say());
console.log(say());
`,
      out: 'true\nfalse\n',
    },
    'as-method': {
      code: prog`
const o = {
  n: 5,
  get: () => this.n,
};
console.log(o.get());
`,
      out: 'undefined\n',
    },
    borrow: {
      code: prog`
const map =
  Array.prototype.map;
const twice = (c) => c + c;
const r =
  map.call("ab", twice);
console.log(r);
`,
      out: "[ 'aa', 'bb' ]\n",
    },
  },
  breaks: {
    'no-this': {
      code: prog`
const tea = {
  price: 10,
  two() { return price * 2; },
};
console.log(tea.two());
`,
      line: 3,
      kind: 'compile',
      shows: 'ReferenceError: price is not defined',
      match: 'ReferenceError: price is not defined',
      why: 'A bare price is a variable, and there is none. The field of the object is this.price.',
      fix: prog`
const tea = {
  price: 10,
  two() { return this.price * 2; },
};
console.log(tea.two());
`,
      out: '20\n',
    },
    'for-each': {
      code: prog`
const cart = {
  items: [],
  add(x) { this.items.push(x); },
};
["tea", "milk"].forEach(cart.add);
console.log(cart.items.length);
`,
      line: 5,
      kind: 'compile',
      shows: "TypeError: Cannot read properties of undefined (reading 'push')",
      match: "TypeError: Cannot read properties of undefined (reading 'push')",
      why: 'forEach gets only the function and calls it without a dot. So this is not the cart, and this.items is undefined.',
      fix: prog`
const cart = {
  items: [],
  add(x) { this.items.push(x); },
};
["tea", "milk"].forEach(
  (x) => cart.add(x),
);
console.log(cart.items.length);
`,
      out: '2\n',
    },
    inner: {
      code: prog`
const scale = {
  factor: 3,
  all(xs) {
    return xs.map(function (x) {
      return x * this.factor;
    });
  },
};
console.log(scale.all([1, 2]));
`,
      line: [4, 5],
      kind: 'wrong',
      shows: '[ NaN, NaN ]\n',
      why: 'The inner function is called by map, without a dot. It has a this of its own, and there is no factor in it.',
      fix: prog`
const scale = {
  factor: 3,
  all(xs) {
    return xs.map((x) => {
      return x * this.factor;
    });
  },
};
console.log(scale.all([1, 2]));
`,
      out: '[ 3, 6 ]\n',
    },
    unused: {
      code: prog`
const box = {
  n: 5,
  show() { console.log(this.n); },
};
const f = box.show;
f.bind(box);
f();
`,
      line: [6, 7],
      kind: 'wrong',
      shows: 'undefined\n',
      why: 'bind does not change f. It gives a new function, and here nobody keeps it.',
      fix: prog`
const box = {
  n: 5,
  show() { console.log(this.n); },
};
const f = box.show;
const g = f.bind(box);
g();
`,
      out: '5\n',
    },
  },
  arrange: {
    bell: {
      before: 'const bell = {\n  sound: "ding",\n  ring() {\n    console.log(this.sound);\n  },\n};',
      lines: ['function run(f) {\n  console.log("before");', '  {{f()|f}};', '}', 'run({{() => bell.ring()|bell.ring|bell.ring()}});'],
      out: 'before\nding\n',
    },
    cheap: {
      lines: ['const shop = {', '  limit: 50,', '  {{cheap(xs)|cheap: (xs) =>}} {', '    return xs.filter((x) => x <= {{this.limit|limit}});', '  },', '};', 'console.log(shop.cheap([20, 80, 50]));'],
      out: '[ 20, 50 ]\n',
    },
  },
  makes: {
    chain: {
      starter: prog`
const fs = require("fs");
const [a, b] = fs.readFileSync(0, "utf8").split(" ").map(Number);

const calc = {
  value: 0,
  start(n) {
    // your code
  },
  // add and times
};

console.log(calc.start(a).add(b).times(2).value);
console.log(calc.start(b).times(a).value);
`,
      idiom: 'Many libraries work like this. On arrays, `xs.filter(…).map(…)` does, too, but with new arrays.',
    },
    tie: {
      starter: prog`
const fs = require("fs");
const [a, b] = fs.readFileSync(0, "utf8").split(" ").map(Number);

function tie(f, obj) {
  return f; // your code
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
      idiom: 'In real code: `scale.times.bind(scale)`, or simply `(x, y) => scale.times(x, y)`.',
    },
    bill: {
      starter: prog`
const fs = require("fs");
const words = fs.readFileSync(0, "utf8").trim().split(" ");

const menu = {
  prices: { tea: 10, cake: 40 },
  tip: 5,
  bill(words) {
    return 0; // your code
  },
};
console.log(menu.bill(words));
`,
      idiom: 'Outside a method form, inside arrow functions: then `this` means one thing all the way down.',
    },
    button: {
      starter: prog`
const fs = require("fs");
const words = fs.readFileSync(0, "utf8").trim().split(" ");

const button = {
  label: "OK",
  handlers: [],
  // on(f) and click(x)
};

button.on(function (x) { console.log(this.label, x); });
button.on((x) => console.log("saw", x));
for (const w of words) button.click(w);
`,
      idiom: 'Browsers do just this: in a handler written with `function`, `this` is the element.',
    },
  },
}
export default pack
