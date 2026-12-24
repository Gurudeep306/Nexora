import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Conversions. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-coe-plus': prog`
const r =
  {=e};                    // @go
console.log(r, typeof r);  // @after
`,
    'pl-js-coe-loose': prog`
const a = {=a};
const b = {=b};            // @start
console.log(a == b);       // @loose
console.log(a === b);      // @strict
`,
    'pl-js-coe-or': prog`
const v = {=v};            // @start
const a = v || 5;          // @or
const b = v ?? 5;          // @nullish
console.log(a, b);         // @after
`,
    'pl-js-coe-object': prog`
const price = {            // @start
  valueOf() {
    return {=n};           // @value
  },
  toString() {
    return "cheap";        // @text
  },
};
console.log({=e});         // @after
`,
  },
  syntax: {
    convert: [
      ['Number("42")', '42, or NaN if it is no number'],
      '\n',
      ['parseInt("42px", 10)', 'the digits at the beginning: 42'],
      '\n',
      ['String(42)', '"42"'],
      '\n\n',
      ['Number.isNaN(x)', 'the only good way to ask for NaN'],
      '\n\n',
      ['"5" + 2', '"52": a text makes + glue'],
      '\n',
      ['"5" * 2', '10: all others calculate'],
    ],
    equal: [
      ['a === b', 'same kind and same value'],
      '\n',
      ['a !== b', 'the opposite'],
      '\n\n',
      ['a == b', 'converts first: avoid it'],
      '\n',
      ['x == null', 'fine: null or undefined'],
      '\n\n',
      ['Number(text) === 3', 'convert yourself, then compare'],
    ],
    'false-ones': [
      ['false, 0, "", null, undefined, NaN', 'these six count as false'],
      '\n\n',
      ['!!x', 'makes a real true or false'],
      '\n',
      ['a || b', 'b if a counts as false'],
      '\n',
      ['a ?? b', 'b only if a is null or undefined'],
      '\n',
      ['a && b', 'b if a counts as true, else a'],
      '\n',
      ['x ??= 5', 'fill x only if nothing is there'],
    ],
    speak: [
      'class Price {\n  ',
      ['valueOf()', 'asked by * - < and +'],
      ' { return this.n; }\n  ',
      ['toString()', 'asked by String() and in template texts'],
      ' { return this.n + " Rs"; }\n}\n\n',
      ['JSON.stringify(o)', 'shows a plain object as a text'],
      '\n',
      ['a - b', 'works if both say a number'],
    ],
  },
  bridge: {},
  labs: {
    divide: {
      code: prog`
console.log(
  "6" / "2",
  "6" + "2",
);
`,
      out: '3 62\n',
    },
    chain: {
      code: prog`
console.log(
  "" == 0,
  "0" == 0,
  "" == "0",
);
`,
      out: 'true true false\n',
    },
    boolean: {
      code: prog`
console.log(
  Boolean("0"),
  Boolean([]),
  Boolean(""),
);
`,
      out: 'true true false\n',
    },
    lists: {
      code: prog`
console.log([1, 2] + [3]);
`,
      out: '1,23\n',
    },
  },
  breaks: {
    sum: {
      code: prog`
const line = "3 4";
const parts = line.split(" ");
const [a, b] = parts;
console.log(a + b);
`,
      line: [3, 4],
      kind: 'wrong',
      shows: '34\n',
      why: 'split gives texts, and + glues them. Turn both parts into numbers as soon as they come in.',
      fix: prog`
const line = "3 4";
const parts = line.split(" ");
const [a, b] = parts.map(Number);
console.log(a + b);
`,
      out: '7\n',
    },
    three: {
      code: prog`
const answer = "3";
if (answer === 3) {
  console.log("yes");
} else {
  console.log("no");
}
`,
      line: 2,
      kind: 'wrong',
      shows: 'no\n',
      why: 'answer is a text, and 3 is a number. === converts nothing, so do it yourself.',
      fix: prog`
const answer = "3";
if (Number(answer) === 3) {
  console.log("yes");
} else {
  console.log("no");
}
`,
      out: 'yes\n',
    },
    volume: {
      code: prog`
const saved = { volume: 0 };
const volume = saved.volume || 50;
console.log(volume);
`,
      line: 2,
      kind: 'wrong',
      shows: '50\n',
      why: '0 counts as false, so || takes the 50. But somebody has chosen the 0. ?? jumps in only for null and undefined.',
      fix: prog`
const saved = { volume: 0 };
const volume = saved.volume ?? 50;
console.log(volume);
`,
      out: '0\n',
    },
    cart: {
      code: prog`
const cart = { tea: 2 };
console.log("Cart: " + cart);
`,
      line: 2,
      kind: 'wrong',
      shows: 'Cart: [object Object]\n',
      why: '+ needs a text, and this is all a plain object says about itself. JSON.stringify shows what is in it.',
      fix: prog`
const cart = { tea: 2 };
const text = JSON.stringify(cart);
console.log("Cart: " + text);
`,
      out: 'Cart: {"tea":2}\n',
    },
  },
  arrange: {
    clean: {
      before: 'const line = "tea, ,milk,";',
      lines: ['const parts = line.split(",");', 'const words = parts.map((w) => {{w.trim()|w}});', 'const full = words.filter({{Boolean|Number}});', 'console.log(full);'],
      out: "[ 'tea', 'milk' ]\n",
    },
    money: {
      lines: ['class Money {', '  constructor(r, p) { this.r = r; this.p = p; }', '  {{valueOf|value}}() {', '    return {{this.r * 100 + this.p|this.r + this.p}};\n  }\n}', 'const [a, b] = [new Money(3, 5), new Money(2, 90)];', 'console.log(a > b, a - b);'],
      out: 'true 15\n',
    },
  },
  makes: {
    double: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trimEnd().split("\n");

for (const line of lines) {
  // your code
  console.log(line);
}
`,
      idiom: '`Number(line)` and a question for NaN is the usual pair. The empty text is the trap in it.',
    },
    own: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

function loose(a, b) {
  return a === b; // your code
}

for (const line of lines) {
  const [a, b] = JSON.parse(line);
  console.log(loose(a, b));
}
`,
      idiom: 'Now that you know what == does, you also know why nearly everybody writes ===.',
    },
    settings: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

for (const line of lines) {
  const s = JSON.parse(line);
  const { size, name, dark } = s; // your code
  console.log("size=" + size + " name=" + name + " dark=" + dark);
}
`,
      idiom: '`??` for each field. For many fields, keep the defaults in one object and loop over its keys.',
    },
    time: {
      starter: prog`
const fs = require("fs");
const parts = fs.readFileSync(0, "utf8").trim().split(" ");

class Time {
  constructor(text) {
    [this.h, this.m] = text.split(":").map(Number);
  }
  // your code
}

const [a, b] = parts.map((p) => new Time(p));
console.log(String(a), "to", String(b));
console.log(b - a);
console.log(a < b ? "in order" : "wrong order");
`,
      idiom: 'Date works the same way: that is why you can subtract two dates.',
    },
  },
}
export default pack
