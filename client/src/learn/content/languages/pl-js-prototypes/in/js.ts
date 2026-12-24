import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Prototypes. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-pro-chain': prog`
const animal = { legs: 4 };
const cat =
  Object.create(animal);
cat.name = "Mia";          // @start
console.log(cat.{=k});     // @look
`,
    'pl-js-pro-write': prog`
const base = { n: 1, list: [] };
const a = Object.create(base);
const b = Object.create(base); // @start
{=op};                     // @do
console.log(
  a.n, a.list.length);     // @after
`,
    'pl-js-pro-new': prog`
function Cup(size) {       // @call
  this.size = size;        // @fill
}
Cup.prototype.full =       // @start
  function () {
    return this.size + " ml";
  };
const c = new Cup({=n});   // @make
console.log(c.full());     // @after
`,
    'pl-js-pro-builtin': prog`
const v = {=v};            // @start
const behind =
  Object.getPrototypeOf;
let p = behind(v);
while (p) {
  console.log(
    p.constructor.name);   // @step
  p = behind(p);           // @next
}
`,
  },
  syntax: {
    behind: [
      'const cat = ',
      ['Object.create(animal)', 'an empty object with animal behind it'],
      ';\n\n',
      ['cat.legs', 'found in animal'],
      '\n',
      ['Object.getPrototypeOf(cat)', 'the object behind cat'],
      '\n\n',
      ['"legs" in cat', 'true: asks the whole chain'],
      '\n',
      ['Object.hasOwn(cat, "legs")', 'false: asks cat only'],
    ],
    hide: [
      ['b.n', 'read: climbs the chain'],
      ';\n',
      ['b.n = 5', 'write: into b, which hides the other n'],
      ';\n',
      ['delete b.n', 'the n of base can be seen again'],
      ';\n\n',
      ['b.list.push(5)', 'careful: changes the shared list'],
      ';\n',
      ['b.list = [...b.list, 5]', 'b gets a list of its own'],
      ';',
    ],
    'with-new': [
      'function ',
      ['Cup(size)', 'capital letter: to be called with new'],
      ' {\n  ',
      ['this.size = size', 'fills the new object'],
      ';\n}\n',
      ['Cup.prototype.full', 'a method, once for all cups'],
      ' = function () {\n  return ',
      ['this.size', 'the cup before the dot'],
      ' + " ml";\n};\nconst c = ',
      ['new Cup(200)', 'makes, fills and gives back'],
      ';',
    ],
    asks: [
      ['x instanceof Error', 'is Error.prototype in the chain?'],
      '\n',
      ['Array.isArray(x)', 'is it a list?'],
      '\n',
      ['typeof x === "string"', 'for texts, numbers, booleans'],
      '\n\n',
      ['Array.prototype.map', 'the one map of all lists'],
      '\n',
      ['Object.create(null)', 'an object with nothing behind it'],
    ],
  },
  bridge: {},
  labs: {
    later: {
      code: prog`
const animal = { legs: 4 };
const cat =
  Object.create(animal);
animal.legs = 3;
console.log(cat.legs);
`,
      out: '3\n',
    },
    uncover: {
      code: prog`
const base = { n: 1 };
const b = Object.create(base);
b.n = 2;
const before = b.n;
delete b.n;
console.log(before, b.n);
`,
      out: '2 1\n',
    },
    keys: {
      code: prog`
function Cup(size) {
  this.size = size;
}
Cup.prototype.full =
  function () {
    return this.size + " ml";
  };

const a = new Cup(200);
const b = new Cup(300);
console.log(Object.keys(a));
console.log(a.full === b.full);
`,
      out: "[ 'size' ]\ntrue\n",
    },
    instance: {
      code: prog`
const e = new TypeError("no");
const a = e instanceof Error;
const b = e instanceof Object;
console.log(a);
console.log(b);
`,
      out: 'true\ntrue\n',
    },
  },
  breaks: {
    'for-in': {
      code: prog`
const drink = { size: "small" };
const tea = Object.create(drink);
tea.name = "chai";
for (const key in tea) {
  console.log(key);
}
`,
      line: 4,
      kind: 'wrong',
      shows: 'name\nsize\n',
      why: 'for…in climbs the chain and lists the fields of drink as well. Object.keys stays with the object itself.',
      fix: prog`
const drink = { size: "small" };
const tea = Object.create(drink);
tea.name = "chai";
const own = Object.keys(tea);
for (const key of own) {
  console.log(key);
}
`,
      out: 'name\n',
    },
    shared: {
      code: prog`
const cart = { items: [] };
const asha = Object.create(cart);
const om = Object.create(cart);
asha.items.push("tea");
console.log(om.items.length);
`,
      line: 4,
      kind: 'wrong',
      shows: '1\n',
      why: 'asha has no items, so the list in cart is found and changed. om finds the same one. Assign a new list instead.',
      fix: prog`
const cart = { items: [] };
const asha = Object.create(cart);
const om = Object.create(cart);
const old = asha.items;
asha.items = [...old, "tea"];
console.log(om.items.length);
`,
      out: '0\n',
    },
    'no-new': {
      code: prog`
function Cup(size) {
  this.size = size;
}

const c = Cup(200);
console.log(c.size);
`,
      line: 5,
      kind: 'compile',
      shows: "TypeError: Cannot read properties of undefined (reading 'size')",
      match: "TypeError: Cannot read properties of undefined (reading 'size')",
      why: 'Without new, Cup is an ordinary call. No object is made, and nothing comes back, so c is undefined.',
      fix: prog`
function Cup(size) {
  this.size = size;
}

const c = new Cup(200);
console.log(c.size);
`,
      out: '200\n',
    },
    words: {
      code: prog`
const count = {};
const words = ["tea", "constructor"];
for (const w of words) {
  count[w] = (count[w] ?? 0) + 1;
}
console.log(count["constructor"]);
`,
      line: 1,
      kind: 'wrong',
      shows: 'function Object() { [native code] }1\n',
      why: 'count looks empty, but Object.prototype behind it has a field constructor. That one is found, and 1 is glued on.',
      fix: prog`
const count = Object.create(null);
const words = ["tea", "constructor"];
for (const w of words) {
  count[w] = (count[w] ?? 0) + 1;
}
console.log(count["constructor"]);
`,
      out: '1\n',
    },
  },
  arrange: {
    defaults: {
      lines: ['const defaults = { size: 14 };', 'const mine = Object.{{create|assign}}(defaults);', 'mine.size = 18;', '{{delete mine.size|mine.size = undefined}};', 'console.log(mine.size, Object.hasOwn(mine, "size"));'],
      out: '14 false\n',
    },
    pure: {
      before: 'const plain = {};',
      lines: ['const pure = Object.create({{null|plain}});', 'console.log("toString" in {{plain|pure}}, "toString" in pure);'],
      out: 'true false\n',
    },
  },
  makes: {
    find: {
      starter: prog`
const fs = require("fs");
const words = fs.readFileSync(0, "utf8").trim().split(" ");

const a = { x: 1 };
const b = Object.create(a);
b.y = 2;
const c = Object.create(b);
c.z = 3;

function steps(o, key) {
  return "-"; // your code
}

for (const w of words) console.log(w, steps(c, w));
`,
      idiom: 'You rarely need this walk yourself. JavaScript does it at every dot.',
    },
    scopes: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

let now = {};
for (const line of lines) {
  const [what, name, value] = line.split(" ");
  if (what === "let") now[name] = value;
  if (what === "get") console.log(now[name] ?? "-");
  // open and close
}
`,
      idiom: 'The chain of prototypes does the search for you: `now[name]` finds the innermost value.',
    },
    build: {
      starter: prog`
const fs = require("fs");
const [x, y] = fs.readFileSync(0, "utf8").split(" ").map(Number);

function Point(x, y) {
  this.x = x;
  this.y = y;
}
Point.prototype.sum = function () {
  return this.x + this.y;
};

function build(F, ...args) {
  // your code
}

const p = build(Point, x, y);
console.log(p.sum());
console.log(p instanceof Point);
`,
      idiom: 'In real code, simply write `new`. Now you know what is behind it.',
    },
    'is-a': {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const values = {
  list: [1],
  problem: new TypeError("x"),
  map: new Map(),
  bare: Object.create(null),
};
const kinds = { Array, Object, Map, Error };

function isA(o, F) {
  return false; // your code
}

for (const line of lines) {
  const [v, k] = line.split(" ");
  console.log(isA(values[v], kinds[k]) ? "yes" : "no");
}
`,
      idiom: '`F.prototype.isPrototypeOf(o)` asks the same question, built in.',
    },
  },
}
export default pack
