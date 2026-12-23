import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Text in JavaScript. Outputs and messages are recorded from real runs. */

/** Reads the whole input as lines. */
export const read = 'const [s] = require("fs").readFileSync(0, "utf8").split("\\n");\n'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-str-find': prog`
const at = text.indexOf(word);  // @start,miss
console.log(at);                // @found,none
`,
    'pl-str-slice': prog`
const s = "report.pdf";            // @start
console.log(s.slice(start, end));  // @ends,take
`,
    'pl-str-split': prog`
const fields = text.split(",");  // @start,cut,last
console.log(fields.length);      // @after
`,
    'pl-str-build': prog`
let s = "";
for (const c of word) {      // @start
  s = s + c;                 // @add
}
const parts = [];            // @room
for (const c of word) {
  parts.push(c);             // @push
}
console.log(parts.join("")); // @after
`,
    'pl-str-parse': prog`
let n = 0;                       // @start
for (const c of text) {
  if (c < "0" || c > "9") {      // @bad
    throw new Error("no number");
  }
  n = n * 10 + Number(c);        // @digit
}
console.log(n);                  // @after
`,
  },
  syntax: {
    search: [
      'const ',
      ['at', 'a position, or -1'],
      ' = ',
      ['s.indexOf("at")', 'where it starts for the first time'],
      ';\nif (',
      ['at !== -1', '-1 means: it is not there'],
      ') {\n  console.log(at);\n}\nif (',
      ['s.includes("dog")', 'only yes or no: true or false'],
      ') {\n  console.log("a dog!");\n}',
    ],
    slice: [
      'const s = "2026-12-11";\nconsole.log(s.slice(',
      ['5', 'start here'],
      ', ',
      ['7', 'stop before this one'],
      '));\nconsole.log(s.slice(',
      ['8', 'no end: up to the last one'],
      '));\nconsole.log(s.slice(',
      ['-2', 'a minus counts from the end: the last two'],
      '));',
    ],
    split: [
      'const ',
      ['fields', 'an array of pieces'],
      ' = "ravi,19,Pune"',
      ['.split(",")', 'cut at every comma'],
      ';\nconst words = "to  be or".split(',
      ['/\\s+/', 'a pattern: one or more spaces'],
      ');\nconsole.log(fields',
      ['.join(" - ")', 'all pieces as one text, with this between'],
      ');',
    ],
    build: [
      ['const parts = [];', 'an array has room to grow'],
      '\nfor (let i = 1; i < 4; i++) {\n  ',
      ['parts.push(i);', 'add a piece at the end'],
      '\n}\nconst s = ',
      ['parts.join("");', 'one text, made once'],
    ],
    parse: [
      'const s = "  42 "',
      ['.trim()', 'spaces off both ends'],
      ';\nconst n = ',
      ['Number(s)', 'the whole text must be a number'],
      ';\nif (s === "" || ',
      ['Number.isNaN(n)', 'NaN means: it was not a number'],
      ') {\n  console.log("not a number");\n} else {\n  console.log(n + 1);\n}',
    ],
  },
  bridge: {
    search: {
      code: 'const at = s.indexOf("at");\nif (at !== -1) {\n  console.log(at);\n}',
      rows: {
        first: { code: 's.indexOf("at")', look: 'indexOf' },
        missing: { code: '-1', look: '-1' },
        whether: { code: 's.includes("at")', look: 'includes' },
        begins: { code: 's.startsWith("the")', look: 'startsWith' },
        last: { code: 's.lastIndexOf("at")', look: 'lastIndexOf' },
      },
    },
    slice: {
      code: 'console.log(s.slice(5, 7));\nconsole.log(s.slice(8));',
      rows: {
        middle: { code: 's.slice(5, 7)', look: 'slice(5, 7)' },
        tail: { code: 's.slice(8)', look: 'slice(8)' },
        three: { code: 's.slice(-3)', look: 'slice(-3)' },
        copy: { code: 's.slice(5, 7)', look: 'slice(5, 7)', means: 'copy', note: 'A text of its own, as far as you can tell.' },
      },
    },
    split: {
      code: 'const fields = s.split(",");\nconsole.log(fields.length);\nconsole.log(fields.join(", "));',
      rows: {
        comma: { code: 's.split(",")', look: 'split' },
        end: { code: '"a,b,".split(",")', look: 'split', means: 'kept', note: '3 fields; the last is empty.' },
        words: { code: 's.trim().split(/\\s+/)', look: 'trim split', note: 'Without `trim` you can get an empty word at each end.' },
        join: { code: 'fields.join(", ")', look: '.join("")' },
      },
    },
    build: {
      code: 'const parts = [];\nfor (const c of word) {\n  parts.push(c);\n}\nconsole.log(parts.join(""));',
      rows: {
        change: { none: true, instead: 'A text never changes. Make a new one: `"J" + s.slice(1)`.' },
        add: { code: 'parts.push(piece)', look: 'push' },
        finish: { code: 'parts.join("")', look: 'join' },
        reverse: { code: '[...s].reverse().join("")', look: 'spread' },
      },
    },
    parse: {
      code: 's = s.trim();\nconst n = Number(s);\nconsole.log(n + 1);',
      rows: {
        trim: { code: 's.trim()', look: 'trim' },
        lower: { code: 's.toLowerCase()', look: 'toLowerCase' },
        replace: { code: 's.replaceAll(" ", "-")', look: 'replaceAll', note: '`replace` with a text changes only the first one.' },
        number: { code: 'Number(s)', look: 'Number' },
        bad: { code: 'Number("12x")', look: 'Number', means: 'NaN', note: 'NaN, and no error. `parseInt` gives 12.' },
      },
    },
  },
  labs: {
    where: {
      code: prog`
const s = "the cat sat";
console.log("first", s.indexOf("at"));
console.log("last", s.lastIndexOf("at"));
console.log("dog", s.includes("dog") ? "yes" : "no");
`,
      out: 'first 5\nlast 9\ndog no\n',
    },
    date: {
      code: prog`
const date = "2026-12-11";
console.log("year", date.slice(0, 4));
console.log("month", date.slice(5, 7));
console.log("day", date.slice(8));
`,
      out: 'year 2026\nmonth 12\nday 11\n',
    },
    fields: {
      code: prog`
const line = "ravi,19,,Pune";
const fields = line.split(",");
console.log(fields.length, "fields");
for (const f of fields) {
  console.log("[" + f + "]");
}
`,
      out: '4 fields\n[ravi]\n[19]\n[]\n[Pune]\n',
    },
    cost: {
      code: prog`
let s = "";
let again = 0;
for (let i = 0; i < 1000; i++) {
  again += s.length;       // the old letters, copied
  s = s + "x";
}
console.log("letters", s.length);
console.log("copied again", again);
`,
      out: 'letters 1000\ncopied again 499500\n',
    },
    clean: {
      code: prog`
let s = "  Asha Rao ";
s = s.trim();
s = s.toLowerCase();
s = s.replaceAll(" ", "-");
console.log(s);
`,
      out: 'asha-rao\n',
    },
  },
  breaks: {
    'at-zero': {
      code: prog`
const s = "the cat sat";
if (s.indexOf("the")) {
  console.log("found");
} else {
  console.log("not found");
}
`,
      line: 2,
      kind: 'wrong',
      shows: 'not found\n',
      why: '`indexOf` gives 0, and 0 counts as false. If it were missing you would get -1, and that counts as true!',
      fix: prog`
const s = "the cat sat";
if (s.includes("the")) {
  console.log("found");
} else {
  console.log("not found");
}
`,
      out: 'found\n',
    },
    month: {
      code: prog`
const date = "2026-12-11";
console.log(date.slice(5, 6));
`,
      line: 2,
      kind: 'wrong',
      shows: '1\n',
      why: 'The month is at 5 **and** 6. The end is left out, so it must be 7.',
      fix: prog`
const date = "2026-12-11";
console.log(date.slice(5, 7));
`,
      out: '12\n',
    },
    'two-spaces': {
      code: prog`
const words = "red  blue".split(" ");
console.log(words.length);
`,
      line: 1,
      kind: 'wrong',
      shows: '3\n',
      why: '`split(" ")` cuts at every single space. Between the two spaces lies an empty word.',
      fix: prog`
const words = "red  blue".split(/\s+/);
console.log(words.length);
`,
      out: '2\n',
    },
    capital: {
      code: prog`
let name = "jo";
name[0] = "J";
console.log(name);
`,
      line: 2,
      kind: 'wrong',
      shows: 'jo\n',
      why: 'A text never changes. JavaScript ignores the line without a word, unless the file is in strict mode, where it is a TypeError.',
      fix: prog`
let name = "jo";
name = "J" + name.slice(1);
console.log(name);
`,
      out: 'Jo\n',
    },
    'text-sum': {
      code: prog`
const [a, b] = "5 3".split(" ");
console.log(a + b);
`,
      line: 2,
      kind: 'wrong',
      shows: '53\n',
      why: 'Both pieces are texts, so `+` joins them. `a - b` would give 2, which makes this mistake hard to see.',
      fix: prog`
const [a, b] = "5 3".split(" ");
console.log(Number(a) + Number(b));
`,
      out: '8\n',
    },
  },
  arrange: {
    'count-all': {
      before: 'const s = "aaaa";\nlet count = 0;\nlet at = s.indexOf("aa");',
      lines: ['while (at {{!==|===}} -1) {', '  count++;', '  at = s.indexOf("aa", at + {{2|1}});'],
      after: '}\nconsole.log(count);',
      free: [[1, 2]],
      out: '2\n',
    },
    'last-dot': {
      before: 'const s = "report.final.pdf";',
      lines: ['const dot = s.{{lastIndexOf|indexOf}}(".");', 'const name = s.slice({{0, dot|dot}});', 'const ending = s.slice({{dot + 1|dot}});'],
      after: 'console.log(name);\nconsole.log(ending);',
      free: [[1, 2]],
      out: 'report.final\npdf\n',
    },
    join: {
      before: 'const words = ["red", "green", "blue"];',
      lines: ['let out = "";', 'for (let i = 0; i < words.length; i++) {', '  if (i {{> 0|>= 0}}) {', '    out += ", ";', '  }', '  out += words[i];'],
      after: '}\nconsole.log(out);',
      out: 'red, green, blue\n',
    },
    backwards: {
      before: 'const s = "stressed";',
      lines: ['const parts = [];', 'for (let i = {{s.length - 1|s.length - 2}}; i {{>= 0|> 0}}; i--) {', '  parts.push(s[i]);', '}', 'console.log(parts.join(""));'],
      out: 'desserts\n',
    },
    digits: {
      before: 'const s = "407";',
      lines: ['let n = 0;', 'for (const c of s) {', '  const d = c.charCodeAt(0) - {{"0".charCodeAt(0)|0}};', '  n = n {{* 10|* 1}} + d;', '}', 'console.log(n + 1);'],
      out: '408\n',
    },
  },
  makes: {
    'every-start': { idiom: '`text.startsWith(w, i)` asks whether w begins at i, without cutting anything.', starter: 'const [text, w] = require("fs").readFileSync(0, "utf8").split("\\n");\n\n// your code here\n' },
    'after-at': { idiom: '`const [, rest = "none"] = s.split("@")` is short, but a second @ cuts again.', starter: `${read}\n// your code here\n` },
    'sum-fields': { idiom: '`Number("")` is 0, which helps here. More often it hides a mistake.', starter: `${read}\n// your code here\n` },
    squeeze: { idiom: '`s.replace(/(.)\\1+/g, "$1")` does it with a pattern.', starter: `${read}\n// your code here\n` },
    double: { idiom: '`Number` wants the whole text. `parseInt("12x")` happily gives 12.', starter: `${read}\n// your code here\n` },
  },
  questions: {
    'st-sea-none': { code: 's.indexOf("dog")', options: ['0', '-1', 'undefined'], answer: 1, miss: ['0 is a real position: the text would begin with dog.', '', 'indexOf always gives a number.'], explain: '−1 is no position, so it can say “not there”. If you only want yes or no, write `s.includes("dog")`.' },
    'st-spl-end': { code: '"a,b,".split(",").length' },
    'st-bld-place': { code: 'let s = "jo";\ns[0] = "J";', answer: 1, miss: ['A text can’t be changed here, not even one letter.', '', 'You might wish for one. In a plain script, no error comes.'], explain: 'JavaScript ignores the line. Make a new text: `"J" + s.slice(1)`.' },
    'st-prs-abc': { code: 'Number("abc")', options: ['It gives 0', 'It stops with an error', 'It gives NaN'], answer: 2, miss: ['That is what an empty text gives, not this one.', 'The program goes on, and the mistake travels with it.', ''], explain: 'NaN means “not a number”. Everything you count with it is NaN too, so test with `Number.isNaN`.' },
  },
}
export default pack
