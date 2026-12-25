import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'read-imports': prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

for (const line of lines) {
  const what = line.slice("import ".length, line.indexOf(" from"));
  const braces = what.match(/\{(.*)\}/);
  const main = what.replace(/,?\s*\{.*\}/, "").trim();
  if (main) console.log(main, "=", "default");
  if (braces) {
    for (const piece of braces[1].split(",")) {
      const [there, here = there] = piece.trim().split(" as ");
      console.log(here, "=", there);
    }
  }
}
`,
  'sort-out': prog`
const fs = require("fs");
const [first, ...lines] = fs.readFileSync(0, "utf8").trim().split("\n");
const installed = new Set(first.split(" "));

for (const a of lines) {
  const parts = a.split("/");
  const name = parts.slice(0, a[0] === "@" ? 2 : 1).join("/");
  if (a.startsWith("./") || a.startsWith("../")) {
    console.log("file");
  } else if (a.startsWith("node:")) {
    console.log("built in");
  } else if (installed.has(name)) {
    console.log("package", name);
  } else {
    console.log("not found");
  }
}
`,
  'own-require': prog`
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

const cache = {};
function load(name) {
  if (!cache[name]) {
    const module = { exports: {} };
    cache[name] = module;
    files[name](module, module.exports, load);
  }
  return cache[name].exports;
}

const all = names.map((name) => load(name));
for (const x of all) console.log(JSON.stringify(x));
`,
  'load-order': prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const needs = {};
for (const line of lines) {
  const [file, list] = line.split(": ");
  needs[file] = list.split(" ");
}

const seen = new Set();
function visit(file) {
  if (seen.has(file)) return;
  seen.add(file);
  for (const other of needs[file] ?? []) visit(other);
  console.log(file);
}
visit("main");
`,
}
export default solutions
