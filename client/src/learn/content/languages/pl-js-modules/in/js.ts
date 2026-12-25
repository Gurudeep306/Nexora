import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Modules in depth. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-mod-live': prog`
// main.mjs
import { n, add }          // @open
  from "./count.mjs";      // @open
const copy = n;            // @copy
add({=k});                 // @add
console.log(n, copy);      // @after

// count.mjs
export let n = {=s};
export function add(k) {
  n += k;                  // @add
}
`,
    'pl-js-mod-walk': prog`
const box = "/node_modules/tea";
const at = "{=at}" + box;
let dir = "/shop/src/app"; // @start
while (dir && dir + box !== at) {
  const i = dir.lastIndexOf("/"); // @up
  dir = dir.slice(0, i);   // @up
}
console.log(               // @found
  dir ? dir + box : "not found");
`,
    'pl-js-mod-which': prog`
const name = "{=name}";
const type = "{=type}";    // @start
let use = "require";       // @old
if (name.endsWith(".mjs")) // @mjs
  use = "import";
else if (name.endsWith(".cjs")) // @cjs
  use = "require";
else if (type === "module") // @type
  use = "import";
console.log(use);
`,
    'pl-js-mod-order': prog`
// main.mjs
console.log("main");       // @line
import "./a.mjs";          // @start
import "./b.mjs";

// a.mjs
import "./{=x}.mjs";
console.log("a");          // @a

// b.mjs
console.log("b");          // @b

// c.mjs
console.log("c");          // @c
`,
  },
  syntax: {
    forms: [
      ['export function total() {}', 'a named export'],
      '\n',
      ['export default class Shop {}', 'the one main thing of the file'],
      '\n\nimport ',
      ['Shop', 'the default. Any name will do'],
      ', ',
      ['{ total }', 'a named one. The name must match'],
      ' from "./shop.mjs";\nimport { ',
      ['total as sum', 'the same, under another name here'],
      ' } from "./shop.mjs";\nimport ',
      ['* as shop', 'everything, as shop.total and so on'],
      ' from "./shop.mjs";',
    ],
    kinds: [
      ['"./prices.mjs"', 'a file beside this one'],
      '\n',
      ['"../data/a.mjs"', 'up one folder, then into data'],
      '\n\n',
      ['"node:fs"', 'built into Node'],
      '\n\n',
      ['"tea"', 'a package from node_modules'],
      '\n',
      ['"tea/green"', 'one part of that package'],
      '\n',
      ['"@om/cups"', 'a package with a scope in its name'],
    ],
    require: [
      ['module.exports = { total };', 'in prices.cjs: this is handed out'],
      '\n\nconst { total } = ',
      ['require("./prices.cjs")', 'run the file, get its exports'],
      ';\n\n',
      ['__dirname', 'the folder of this file'],
      '\n',
      ['import.meta.dirname', 'the same in a module'],
    ],
    dynamic: [
      'async function draw() {\n  const { chart } = ',
      ['await import("./chart.mjs")', 'loaded now, not at the start'],
      ';\n  chart();\n}\n\n',
      ['import("./chart.mjs")', 'a promise for all its exports'],
      '\n  .then((m) => ',
      ['m.default', 'the default export is called default'],
      ');\n\nimport ',
      ['data from "./a.json" with { type: "json" }', 'JSON can be imported, too'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    'taken-out': {
      code: prog`
const count = {
  n: 0,
  add() { this.n++; },
};
const { n } = count;
count.add();
console.log(n, count.n);
`,
      out: '0 1\n',
    },
    join: {
      code: prog`
const path =
  require("node:path");
const full = path.posix.join(
  "/shop/src",
  "../data/a.json",
);
console.log(full);
`,
      out: '/shop/data/a.json\n',
    },
    'same-one': {
      code: prog`
const a = require("node:path");
const b = require("node:path");
console.log(a === b);
`,
      out: 'true\n',
    },
    'then-loaded': {
      code: prog`
import("node:path").then(
  () => console.log("ready"),
);
console.log("go on");
`,
      out: 'go on\nready\n',
    },
  },
  breaks: {
    exact: {
      code: prog`
const { baseName } =
  require("node:path");
console.log(baseName("/om/tea.txt"));
`,
      line: 1,
      kind: 'compile',
      shows: 'TypeError: baseName is not a function',
      match: 'TypeError: baseName is not a function',
      why: 'It is called basename. With require, a wrong name is simply undefined, until you call it. An import would have refused it at once.',
      fix: prog`
const { basename } =
  require("node:path");
console.log(basename("/om/tea.txt"));
`,
      out: 'tea.txt\n',
    },
    'own-folder': {
      code: prog`
const path = require("./path");
const name = path.basename("/x/a.txt");
console.log(name);
`,
      line: 1,
      kind: 'compile',
      shows: "Error: Cannot find module './path'",
      match: "Error: Cannot find module './path'",
      why: './ says: a file of mine, beside this one. There is none. path is built into Node, so write node:path.',
      fix: prog`
const path = require("node:path");
const name = path.basename("/x/a.txt");
console.log(name);
`,
      out: 'a.txt\n',
    },
    exports: {
      code: prog`
exports = { price: 20 };

// what others get:
console.log(module.exports);
`,
      line: 1,
      kind: 'wrong',
      shows: '{}\n',
      why: 'exports is only a variable that points at module.exports. Now it points elsewhere, and others still get the old, empty object.',
      fix: prog`
module.exports = { price: 20 };

// what others get:
console.log(module.exports);
`,
      out: '{ price: 20 }\n',
    },
    'not-yet': {
      code: prog`
async function main() {
  const { join } =
    import("node:path");
  console.log(join("a", "b"));
}
main();
`,
      line: 3,
      kind: 'compile',
      shows: 'TypeError: join is not a function',
      match: 'TypeError: join is not a function',
      why: 'import() gives a promise, and a promise has no join. Await it to get the exports.',
      fix: prog`
async function main() {
  const { join } =
    await import("node:path");
  console.log(join("a", "b"));
}
main();
`,
      out: 'a/b\n',
    },
  },
  arrange: {
    upwards: {
      lines: ['let dir = "/shop/src";', 'while ({{dir|!dir}}) {', '  console.log(dir);', '  dir = dir.slice(0, dir.{{lastIndexOf|indexOf}}("/"));\n}'],
      out: '/shop/src\n/shop\n',
    },
    lazy: {
      lines: ['async function show(file) {\n  console.log("loading");', '  const path = {{await import|import}}("node:path");', '  console.log({{path.basename(file)|file}});\n}', 'show("/home/tea.txt");\nconsole.log("start");'],
      out: 'loading\nstart\ntea.txt\n',
    },
  },
  projects: {
    default: {
      files: [
        {
          name: 'main.mjs',
          code: prog`
import Shop, { tax } from "./shop.mjs";

const shop = new Shop("Om");
console.log(shop.name, tax(200));
`,
        },
        {
          name: 'shop.mjs',
          code: prog`
export default class Shop {
  constructor(name) {
    this.name = name;
  }
}

export function tax(amount) {
  return amount / 20;
}
`,
        },
      ],
      run: [{ cmd: 'node main.mjs', out: 'Om 10\n' }],
    },
    package: {
      files: [
        { name: 'main.mjs', code: 'import { brew } from "tea";\n\nconsole.log(brew("green"));\n' },
        { name: 'node_modules/tea/package.json', code: '{\n  "name": "tea",\n  "version": "1.0.0",\n  "exports": "./start.mjs"\n}\n' },
        { name: 'node_modules/tea/start.mjs', code: 'export { brew } from "./kettle.mjs";\n' },
        {
          name: 'node_modules/tea/kettle.mjs',
          code: prog`
export function brew(kind) {
  return "a cup of " + kind + " tea";
}
`,
        },
      ],
      run: [{ cmd: 'node main.mjs', out: 'a cup of green tea\n' }],
    },
    mixed: {
      files: [
        { name: 'main.mjs', code: 'import prices from "./prices.cjs";\n\nconsole.log(prices);\nconsole.log(prices.total(3));\n' },
        {
          name: 'prices.cjs',
          code: prog`
const tea = 20;

function total(n) {
  return n * tea;
}

module.exports = { tea, total };
`,
        },
      ],
      run: [{ cmd: 'node main.mjs', out: '{ tea: 20, total: [Function: total] }\n60\n' }],
    },
  },
  makes: {
    'read-imports': {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

for (const line of lines) {
  const what = line.slice("import ".length, line.indexOf(" from"));
  // your code
  console.log(what);
}
`,
      idiom: 'Real tools read the whole language with a parser. For one kind of line, a pattern will do.',
    },
    'sort-out': {
      starter: prog`
const fs = require("fs");
const [first, ...lines] = fs.readFileSync(0, "utf8").trim().split("\n");
const installed = new Set(first.split(" "));

for (const a of lines) {
  // your code
  console.log("not found");
}
`,
      idiom: 'Node goes by the same rules, only with real folders.',
    },
    'own-require': {
      starter: prog`
const fs = require("fs");
const names = fs.readFileSync(0, "utf8").trim().split(" ");

const files = {
  prices(module, exports, load) {
    console.log("prices runs");
    exports.tea = 20;
  },
  cart(module, exports, load) {
    console.log("cart runs");
    module.exports = { total: 3 * load("prices").tea };
  },
  ping(module, exports, load) {
    console.log("ping runs");
    load("pong");
    exports.to = "pong";
  },
  pong(module, exports, load) {
    console.log("pong runs");
    load("ping");
    exports.to = "ping";
  },
};

function load(name) {
  return {}; // your code
}

const all = names.map((name) => load(name));
for (const x of all) console.log(JSON.stringify(x));
`,
      idiom: 'This is how Node does it: it wraps every CommonJS file into such a function.',
    },
    'load-order': {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const needs = {};
for (const line of lines) {
  const [file, list] = line.split(": ");
  needs[file] = list.split(" ");
}

// your code
`,
      idiom: 'A walk in depth, printing on the way back. Build tools do exactly this.',
    },
  },
}
export default pack
