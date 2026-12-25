import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Objects. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-obj-path': prog`
const user =
  {=u};                    // @start
const city = user
  ?.home                   // @home
  ?.city                   // @city
  ?? "none";               // @or
console.log(city);         // @after
`,
    'pl-js-obj-copies': prog`
const a = {
  n: 1, box: { k: 1 } };   // @start
const b =
  {=how};                  // @copy
b.n = 2;                   // @n
b.box.k = 2;               // @deep
console.log(a.n, a.box.k); // @after
`,
    'pl-js-obj-get': prog`
const box = {
  w: 4,
  fixed: 4 * 2,            // @fixed
  get area() {             // @get
    return this.w * 2;     // @run
  },
};
box.w = {=n};              // @set
console.log(
  box.fixed, box.area);    // @after
`,
    'pl-js-obj-order': prog`
const keys = "{=ks}";
const o = {};              // @start
for (const k of keys.split(" "))
  o[k] = 1;                // @put
console.log(               // @after
  Object.keys(o).join(" "));
`,
  },
  syntax: {
    reach: [
      ['user.name', 'the field called name'],
      '\n',
      ['user["first name"]', 'any text can be a name'],
      '\n',
      ['user[key]', 'the name stands in the variable key'],
      '\n',
      ['user?.home?.city', 'undefined as soon as something is missing'],
      '\n\n',
      ['Object.hasOwn(user, "age")', 'is there such a field?'],
      '\n',
      ['delete user.age', 'takes the field away'],
      '\n',
      ['{ name, [key]: 1 }', 'short for name: name, and a name from key'],
    ],
    ways: [
      ['const b = a', 'no copy: a second name'],
      ';\n',
      ['{ ...a }', 'a new object, one level deep'],
      ';\n',
      ['structuredClone(a)', 'a new object, all levels'],
      ';\n\n',
      ['a === b', 'the very same object?'],
      '\n',
      ['a.id === b.id', 'compare what matters'],
      '\n\n',
      ['Object.assign(a, { n: 3 })', 'writes these fields into a'],
      ';',
    ],
    inside: [
      'const cart = {\n  items: [],\n  ',
      ['add(x)', 'a method: call it with cart.add("tea")'],
      ' { this.items.push(x); },\n  ',
      ['get count()', 'read it as cart.count'],
      ' { return this.items.length; },\n  ',
      ['set last(x)', 'runs at cart.last = "milk"'],
      ' { this.items[this.items.length - 1] = x; },\n};\n\n',
      ['this', 'the object before the dot'],
      '',
    ],
    lists: [
      ['Object.keys(o)', 'a list of the names'],
      '\n',
      ['Object.values(o)', 'a list of the values'],
      '\n',
      ['Object.entries(o)', 'a list of pairs: [name, value]'],
      '\n',
      ['Object.fromEntries(pairs)', 'and an object again'],
      '\n\nfor (const ',
      ['[name, value]', 'both, in each round'],
      ' of Object.entries(o)) { … }\n\n',
      ['Object.freeze(o)', 'nothing in o can be written any more'],
    ],
  },
  bridge: {},
  labs: {
    'dot-or-bracket': {
      code: prog`
const user =
  { name: "Om", key: "k7" };
const key = "name";
console.log(user.key);
console.log(user[key]);
`,
      out: 'k7\nOm\n',
    },
    equal: {
      code: prog`
const a = { n: 1 };
const b = { n: 1 };
const c = a;
console.log(a === b);
console.log(a === c);
`,
      out: 'false\ntrue\n',
    },
    'write-to-get': {
      code: prog`
const circle = {
  r: 2,
  get d() {
    return this.r * 2;
  },
};
circle.d = 100;
console.log(circle.d);
`,
      out: '4\n',
    },
    frozen: {
      code: prog`
const box = { k: 1 };
const a = { n: 1, box };
Object.freeze(a);
a.n = 5;
a.box.k = 5;
console.log(a.n, a.box.k);
`,
      out: '1 5\n',
    },
  },
  breaks: {
    count: {
      code: prog`
const count = {};
const words = ["tea", "milk", "tea"];
for (const word of words) {
  const n = count[word] ?? 0;
  count.word = n + 1;
}
console.log(count);
`,
      line: 5,
      kind: 'wrong',
      shows: '{ word: 1 }\n',
      why: 'After the dot stands a name, not a variable. So there is one field, called word. Square brackets look the variable up.',
      fix: prog`
const count = {};
const words = ["tea", "milk", "tea"];
for (const word of words) {
  const n = count[word] ?? 0;
  count[word] = n + 1;
}
console.log(count);
`,
      out: '{ tea: 2, milk: 1 }\n',
    },
    includes: {
      code: prog`
const cart = [{ id: 1 }, { id: 2 }];
const item = { id: 2 };
console.log(cart.includes(item));
`,
      line: 3,
      kind: 'wrong',
      shows: 'false\n',
      why: '{ id: 2 } in this line makes a new object, and includes compares with ===. Ask for the id instead.',
      fix: prog`
const cart = [{ id: 1 }, { id: 2 }];
const item = { id: 2 };
const found =
  cart.some((x) => x.id === item.id);
console.log(found);
`,
      out: 'true\n',
    },
    'no-call': {
      code: prog`
const cart = {
  prices: [20, 30],
  total() {
    const [a, b] = this.prices;
    return a + b;
  },
};
console.log(cart.total);
`,
      line: 8,
      kind: 'wrong',
      shows: '[Function: total]\n',
      why: 'total is a method. Without round brackets you get the function itself, and it does not run.',
      fix: prog`
const cart = {
  prices: [20, 30],
  total() {
    const [a, b] = this.prices;
    return a + b;
  },
};
console.log(cart.total());
`,
      out: '50\n',
    },
    walk: {
      code: prog`
const cost = { tea: 10, cake: 40 };
let sum = 0;
for (const p of cost) {
  sum += p;
}
console.log(sum);
`,
      line: 3,
      kind: 'compile',
      shows: 'TypeError: cost is not iterable',
      match: 'TypeError: cost is not iterable',
      why: 'for…of walks over lists, and a plain object is none. Object.values makes a list of its values.',
      fix: prog`
const cost = { tea: 10, cake: 40 };
let sum = 0;
const all = Object.values(cost);
for (const p of all) {
  sum += p;
}
console.log(sum);
`,
      out: '50\n',
    },
  },
  arrange: {
    warm: {
      lines: ['const room = {', '  c: 20,', '  {{get f|f}}() {', '    return {{this.c|c}} * 9 / 5 + 32;', '  },', '};', 'room.c = 100;', 'console.log(room.f);'],
      out: '212\n',
    },
    raise: {
      before: 'const prices =\n  { tea: 10, cake: 40 };',
      lines: ['const pairs = Object.{{entries|values|keys}}(prices);', 'const more = pairs.map(([name, p]) => {{[name, p + 2]|p + 2}});', 'console.log(Object.fromEntries(more));'],
      out: '{ tea: 12, cake: 42 }\n',
    },
  },
  makes: {
    get: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");
const data = JSON.parse(lines[0]);

function get(o, path) {
  return "-"; // your code
}

for (const path of lines.slice(1)) {
  console.log(get(data, path));
}
`,
      idiom: 'With reduce it is one line: `path.split(".").reduce((now, step) => now?.[step], o)`.',
    },
    alike: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

function alike(a, b) {
  return a === b; // your code
}

for (const line of lines) {
  const [a, b] = JSON.parse(line);
  console.log(alike(a, b) ? "same" : "different");
}
`,
      idiom: 'In Node, `util.isDeepStrictEqual(a, b)` does this job, also for dates and Maps.',
    },
    timer: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const timer = {
  seconds: 0,
  // your code
};

for (const line of lines) {
  const [what, value] = line.split(" ");
  if (what === "=") timer.text = value;
  else timer.seconds += Number(value);
  console.log(timer.text);
}
`,
      idiom: 'One stored value, two ways to see it. So the two can never disagree.',
    },
    cheap: {
      starter: prog`
const fs = require("fs");
const [first, second] = fs.readFileSync(0, "utf8").trim().split("\n");
const prices = JSON.parse(first);
const money = Number(second);

// your code
`,
      idiom: 'entries, then filter or map, then fromEntries: this is how you edit an object as a list.',
    },
  },
}
export default pack
