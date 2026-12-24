import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Destructuring, spread and rest. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-des-array': prog`
const xs = [{=xs}];        // @start
const [
  first, second = 0,       // @take
  ...rest                  // @rest
] = xs;
console.log(first, second, rest); // @after
`,
    'pl-js-des-object': prog`
const user = { name: "Om",
  age: {=a},               // @start
  city: {=c} };
const {
  name,                    // @name
  age: years,              // @years
  city = "Pune",           // @city
} = user;
console.log(name, years, city); // @after
`,
    'pl-js-des-spread': prog`
const last = "{=o}";
const base = {
  size: 14, dark: false }; // @start
const mine = {
  size: {=s}, font: "Inter" };
const all = last === "mine"
  ? { ...base, ...mine }   // @first,second
  : { ...mine, ...base };
console.log(all);          // @after
`,
    'pl-js-des-rest': prog`
function bill(
  shop,                    // @shop
  ...prices) {             // @gather
  let sum = 0;
  for (const p of prices)
    sum += p;              // @sum
  return shop + " " + sum;
}

const xs = [{=xs}];        // @start
console.log(
  bill("Om", ...xs));      // @after
`,
  },
  syntax: {
    places: [
      'const [a, ',
      [', ', 'an empty place: skip this item'],
      'c',
      [' = 0', 'taken when there is no such item'],
      ', ',
      ['...others', 'an array with all that is left'],
      '] = xs;\n\n',
      ['[a, b] = [b, a]', 'swaps two names, no third one needed'],
      ';\n\nfor (const ',
      ['[i, x]', 'each pair is taken apart at once'],
      ' of xs.entries()) { … }',
    ],
    names: [
      'const {\n  ',
      ['name', 'reads user.name into name'],
      ',\n  ',
      ['age: years', 'reads user.age into years'],
      ',\n  ',
      ['city = "Pune"', 'taken when the field is undefined'],
      ',\n  address: ',
      ['{ zip }', 'reads user.address.zip'],
      ',\n  ',
      ['...rest', 'an object with all other fields'],
      '\n} = user;',
    ],
    dots: [
      ['[...a, ...b]', 'both arrays, one after the other'],
      ';\n',
      ['[...a]', 'a copy, one level deep'],
      ';\n',
      ['{ ...user }', 'the same for an object'],
      ';\n',
      ['{ ...user, age: 31 }', 'a copy in which one field differs'],
      ';\n',
      ['{ ...defaults, ...mine }', 'the later one wins'],
      ';',
    ],
    options: [
      'function tea(name, {\n  ',
      ['size = "small"', 'may be left out'],
      ',\n  ',
      ['hot = true', 'read by name, so the order is free'],
      ',\n} ',
      ['= {}', 'when the caller gives no object at all'],
      ') { … }\n\ntea("chai");\ntea("chai", ',
      ['{ hot: false }', 'only what is different'],
      ');',
    ],
  },
  bridge: {},
  labs: {
    swap: {
      code: prog`
let a = 3;
let b = 8;
[a, b] = [b, a];
console.log(a, b);
`,
      out: '8 3\n',
    },
    without: {
      code: prog`
const user =
  { name: "Om", pin: 42, age: 30 };
const { pin, ...rest } = user;
console.log(rest);
`,
      out: "{ name: 'Om', age: 30 }\n",
    },
    'one-level': {
      code: prog`
const a =
  { name: "tea", tags: ["hot"] };
const b = { ...a };
b.name = "cake";
b.tags.push("sweet");
console.log(a.name);
console.log(a.tags.length);
`,
      out: 'tea\n2\n',
    },
    defaults: {
      code: prog`
function order(
  what,
  { size = "small", hot = true } = {},
) {
  const t = hot ? "hot" : "cold";
  console.log(what, size, t);
}

order("tea", {});
order("milk", { hot: false });
order("soup");
`,
      out: 'tea small hot\nmilk small cold\nsoup small hot\n',
    },
  },
  breaks: {
    'no-semicolon': {
      code: prog`
let a = 1
let b = 2
[a, b] = [b, a]
console.log(a, b)
`,
      line: [2, 3],
      kind: 'compile',
      shows: "ReferenceError: Cannot access 'b' before initialization",
      match: "ReferenceError: Cannot access 'b' before initialization",
      why: 'Without a semicolon, line 3 belongs to line 2: 2[a, b] = … . So b is read while it is still being made.',
      fix: prog`
let a = 1
let b = 2;
[a, b] = [b, a]
console.log(a, b)
`,
      out: '2 1\n',
    },
    renamed: {
      code: prog`
const item =
  { name: "tea", price: 20 };
const { cost: price } = item;
console.log(price);
`,
      line: 2,
      kind: 'wrong',
      shows: 'undefined\n',
      why: 'The field stands left of the colon, the new name right of it. There is no field cost, so you get undefined.',
      fix: prog`
const item =
  { name: "tea", price: 20 };
const { price: cost } = item;
console.log(cost);
`,
      out: '20\n',
    },
    order: {
      code: prog`
const om = { name: "Om", age: 30 };
const older = { age: 31, ...om };
console.log(older);
`,
      line: 2,
      kind: 'wrong',
      shows: "{ age: 30, name: 'Om' }\n",
      why: 'The dots come last, so the old age replaces the new one. First pour in, then write what is different.',
      fix: prog`
const om = { name: "Om", age: 30 };
const older = { ...om, age: 31 };
console.log(older);
`,
      out: "{ name: 'Om', age: 31 }\n",
    },
    largest: {
      code: prog`
const xs = [4, 9, 2];
const top = Math.max(xs);
console.log(top);
`,
      line: 2,
      kind: 'wrong',
      shows: 'NaN\n',
      why: 'Math.max wants numbers, one after the other, and it got one array. Three dots spread the array out.',
      fix: prog`
const xs = [4, 9, 2];
const top = Math.max(...xs);
console.log(top);
`,
      out: '9\n',
    },
  },
  arrange: {
    deep: {
      before: 'const user = {\n  address: { city: "Pune", zip: 411001 },\n  name: "Asha",\n};',
      lines: ['const {{{ name, address }|[name, address]}} = user;', 'const { city } = {{address|user|name}};', 'console.log(name, city);'],
      out: 'Asha Pune\n',
    },
    tagged: {
      lines: ['function show(title, {{...tags|tags}}) {', '  console.log(title, tags.length);', '}', 'const words = ["color", "spring", "sweets"];', 'show("Holi", {{...words|words}});'],
      out: 'Holi 3\n',
    },
  },
  makes: {
    route: {
      starter: prog`
const fs = require("fs");
const stops = fs.readFileSync(0, "utf8").trim().split(" ");

const [from, ...others] = stops;
// your code
console.log(from);
`,
      idiom: 'Rest takes the front off well. For the last item: `stops.at(-1)`, and `stops.slice(1, -1)` for the middle.',
    },
    label: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

for (const line of lines) {
  const parcel = JSON.parse(line);
  const { name } = parcel; // take out the city, too
  console.log(name);
}
`,
      idiom: 'Many would write `parcel.address?.city ?? "Pune"`, which also covers null.',
    },
    cart: {
      starter: prog`
const fs = require("fs");
const name = fs.readFileSync(0, "utf8").trim();

function add(cart, name) {
  return cart; // your code
}

const cart = [{ name: "tea", qty: 1 }, { name: "milk", qty: 1 }];
const next = add(cart, name);
const show = (c) => c.map((x) => x.name + " " + x.qty).join(", ");
console.log(show(next));
console.log("before:", show(cart));
`,
      idiom: '`map` with a spread for the one that changes is the pattern used in React state.',
    },
    line: {
      starter: prog`
const fs = require("fs");
const n = Number(fs.readFileSync(0, "utf8"));

function line(length) { // and the options
  return "";
}

console.log(line(n));
console.log(line(n, { char: "=" }));
console.log(line(n, { ends: "|" }));
console.log(line(n, { ends: "+", char: "*" }));
`,
      idiom: 'Options go last, in one object, with `= {}`: you will find this in almost every library.',
    },
  },
}
export default pack
