import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* JSON, dates and patterns. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-data-json': prog`
const o = {
  name: "Om",
  x: {=x},                 // @start
};
const text =
  JSON.stringify(o);       // @text
console.log(text);
const back =
  JSON.parse(text);        // @parse
console.log(back.x);       // @after
`,
    'pl-js-data-month': prog`
const d = new Date(
  Date.UTC(2026, 0, {=d})); // @make
d.setUTCMonth(
  d.getUTCMonth() + 1);    // @next
console.log(
  d.toISOString()          // @after
    .slice(0, 10));
`,
    'pl-js-data-walk': prog`
const text = "{=s}";       // @start
const m = text.match(/\d+/); // @try
if (m)
  console.log(m[0], m.index); // @after
else
  console.log(null);
`,
    'pl-js-data-groups': prog`
const text = "{=s}";       // @start
const re = /([a-z])=(\d+)/g;
for (const m of
     text.matchAll(re)) {  // @find
  console.log(m[1], m[2]); // @print
}
`,
  },
  syntax: {
    'both-ways': [
      ['JSON.stringify(o)', 'the object as a text'],
      '\n',
      ['JSON.stringify(o, null, 2)', 'with line breaks, for people'],
      '\n\n',
      ['JSON.parse(text)', 'a new object made from the text'],
      '\n',
      ['new Date(back.day)', 'a date must be built again'],
      '\n',
      ['[...set]', 'write a Set as a list'],
    ],
    'make-read': [
      ['new Date("2026-03-14")', 'midnight in UTC on this day'],
      '\n',
      ['new Date(day)', 'a copy, a Date of its own'],
      '\n\n',
      ['d.getUTCMonth()', '0 to 11'],
      '\n',
      ['d.getUTCDate()', 'day in the month, 1 to 31'],
      '\n',
      ['d.getUTCDay()', 'weekday, 0 is Sunday'],
      '\n',
      ['d.toISOString()', '"2026-03-14T00:00:00.000Z"'],
      '\n',
      ['b - a', 'milliseconds between the two'],
    ],
    signs: [
      '/',
      ['^', 'the text begins here'],
      ['[A-Z]', 'one capital letter'],
      ['\\d{2}', 'exactly two digits'],
      ['-?', 'a dash, or none'],
      ['\\w+', 'one or more letters, digits or _'],
      ['$', 'the text ends here'],
      '/',
      ['i', 'big and small letters are the same'],
      '\n\n',
      ['re.test(text)', 'true or false'],
      '\n',
      ['text.match(re)', 'the first piece, or null'],
    ],
    pieces: [
      'const re = /',
      ['(\\d+)', 'group 1: keep these digits'],
      ':(\\d+)/',
      ['g', 'all pieces, not only the first'],
      ';\n\n',
      ['text.matchAll(re)', 'one m for each piece'],
      '\n',
      ['m[1]', 'what the first bracket held'],
      '\n\n',
      ['text.replace(re, "$2.$1")', 'a new text, with groups put back'],
      '\n',
      ['text.replaceAll("-", "/")', 'a fixed text, everywhere'],
    ],
  },
  bridge: {},
  labs: {
    'in-a-list': {
      code: prog`
const xs = [undefined, 1, NaN];
const text =
  JSON.stringify(xs);
console.log(text);
`,
      out: '[null,1,null]\n',
    },
    'which-month': {
      code: prog`
const ms =
  Date.UTC(2026, 3, 1);
const text =
  new Date(ms).toISOString();
console.log(text.slice(0, 10));
`,
      out: '2026-04-01\n',
    },
    whole: {
      code: prog`
const code = "12345";
const a = /\d{4}/;
const b = /^\d{4}$/;
console.log(a.test(code));
console.log(b.test(code));
`,
      out: 'true\nfalse\n',
    },
    remembers: {
      code: prog`
const re = /a/g;
console.log(re.test("cat"));
console.log(re.test("cat"));
`,
      out: 'true\nfalse\n',
    },
  },
  breaks: {
    'date-back': {
      code: prog`
const day = new Date("2026-03-14");
const trip = { to: "Goa", day };
const text = JSON.stringify(trip);
const back = JSON.parse(text);
console.log(back.to);
console.log(back.day.getUTCDate());
`,
      line: 6,
      kind: 'runtime',
      shows: 'Goa\nTypeError: back.day.getUTCDate is not a function',
      match: 'TypeError: back.day.getUTCDate is not a function',
      why: 'day went out as a Date and came back as a text. A text has no getUTCDate. Build a Date from it.',
      fix: prog`
const day = new Date("2026-03-14");
const trip = { to: "Goa", day };
const text = JSON.stringify(trip);
const back = JSON.parse(text);
console.log(back.to);
const d = new Date(back.day);
console.log(d.getUTCDate());
`,
      out: 'Goa\n14\n',
    },
    'one-date': {
      code: prog`
const day = (d) =>
  d.toISOString().slice(0, 10);

const start =
  new Date("2026-03-01");
const end = start;
const n = end.getUTCDate();
end.setUTCDate(n + 7);
console.log(day(start), day(end));
`,
      line: 6,
      kind: 'wrong',
      shows: '2026-03-08 2026-03-08\n',
      why: 'There is only one Date with two names. set… changes it, and both names see that. Make a new one first.',
      fix: prog`
const day = (d) =>
  d.toISOString().slice(0, 10);

const start =
  new Date("2026-03-01");
const end = new Date(start);
const n = end.getUTCDate();
end.setUTCDate(n + 7);
console.log(day(start), day(end));
`,
      out: '2026-03-01 2026-03-08\n',
    },
    dot: {
      code: prog`
const price = /^\d+.\d\d$/;
console.log(price.test("12.50"));
console.log(price.test("12x50"));
`,
      line: 1,
      kind: 'wrong',
      shows: 'true\ntrue\n',
      why: 'In a pattern, a dot stands for any character, also for an x. A real dot needs a backslash before it.',
      fix: prog`
const price = /^\d+\.\d\d$/;
console.log(price.test("12.50"));
console.log(price.test("12x50"));
`,
      out: 'true\nfalse\n',
    },
    'first-only': {
      code: prog`
const day = "2026-03-14";
const text = day.replace("-", "/");
console.log(text);
`,
      line: 2,
      kind: 'wrong',
      shows: '2026/03-14\n',
      why: 'With a text to look for, replace changes only the first one it meets. replaceAll changes them all.',
      fix: prog`
const day = "2026-03-14";
const text =
  day.replaceAll("-", "/");
console.log(text);
`,
      out: '2026/03/14\n',
    },
  },
  arrange: {
    safe: {
      lines: ['function read(text) {', '  {{try|if}} {', '    return JSON.parse(text);', '  } {{catch|else}} {', '    return null;\n  }\n}', 'console.log(read("[1, 2]").length, read("[1, 2"));'],
      out: '2 null\n',
    },
    turned: {
      before: 'const day = "2026-03-14";',
      lines: ['const re = {{/(\\d+)-(\\d+)-(\\d+)/|/\\d+-\\d+-\\d+/}};', 'const text = day.replace(re, {{"$3.$2.$1"|"$1.$2.$3"}});', 'console.log(text);'],
      out: '14.03.2026\n',
    },
  },
  makes: {
    lines: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

for (const line of lines) {
  const { name, marks } = JSON.parse(line);
  // your code
  console.log(name);
}
`,
      idiom: 'Keep the try small: only around `JSON.parse`. Otherwise it hides mistakes of your own.',
    },
    due: {
      starter: prog`
const fs = require("fs");
const [day, n] = fs.readFileSync(0, "utf8").trim().split(" ");

const d = new Date(day);
// your code
console.log(d.toISOString().slice(0, 10));
`,
      idiom: '`d.toLocaleDateString("en", { weekday: "short", timeZone: "UTC" })` gives Mon as well, in any language you like.',
    },
    plates: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const plate = /[A-Z]/; // your pattern
for (const line of lines) {
  console.log(plate.test(line) ? "ok" : "no");
}
`,
      idiom: 'Give a pattern a good name. Nobody likes to read it a second time.',
    },
    hide: {
      starter: prog`
const fs = require("fs");
const text = fs.readFileSync(0, "utf8").trimEnd();

// your code
console.log(text);
`,
      idiom: 'One replace for the whole text is enough. No loop over the lines is needed.',
    },
  },
}
export default pack
