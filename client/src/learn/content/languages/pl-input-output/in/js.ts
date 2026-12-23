import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

/* Reading input and printing output in JavaScript. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-io-streams': prog`
const fs = require("fs");   // @start
const text =   // @start
  fs.readFileSync(0, "utf8");   // @start
const lines = text.split("\n");   // @start
const name = lines[0];   // @read
console.log(   // @write
  ${BT}Hello, ${'$'}{name}!${BT});   // @write
`,
    'pl-io-lines': prog`
const fs = require("fs");   // @start
const text =   // @start
  fs.readFileSync(0, "utf8");   // @start
const lines = text.split("\n");   // @start
const a = lines[0];   // @first
const b = lines[1];   // @second
console.log(${BT}${'$'}{b} ${'$'}{a}${BT});   // @print
`,
    'pl-io-numbers': prog`
const fs = require("fs");   // @start,a,b
const text =   // @start,a,b
  fs.readFileSync(0, "utf8");   // @start,a,b
const [a, b] =   // @start,a,b
  text.split(" ").map(Number);   // @start,a,b
console.log(a + b);   // @print
`,
    'pl-io-width': prog`
console.log(   // @start,one
  String(7).padStart(4));   // @start,one
console.log(   // @two
  String(42).padStart(4));   // @two
console.log(   // @three,done
  String(365).padStart(4));   // @three,done
`,
    'pl-io-buffer': prog`
console.log(1);   // @slow1
console.log(2);   // @slow2
console.log(3);   // @slow3
out.push(1);   // @fill1
out.push(2);   // @fill2
out.push(3);   // @fill3
console.log(out.join("\n"));   // @flush
`,
  },
  syntax: {
    'read-two': [
      'const ',
      ['[a, b]', 'two names for two numbers'],
      ' = line',
      ['.split(" ")', 'cut into pieces at the spaces'],
      ['.map(Number)', 'makes a number out of every piece'],
      ';',
    ],
    'read-line': [
      'fs.',
      ['readFileSync', 'reads everything at once'],
      '(',
      ['0', 'from the input'],
      ', ',
      ['"utf8"', 'as text'],
      ')\n   .',
      ['split("\\n")', 'cut it into lines'],
      ['[0]', 'take the first'],
    ],
    trim: [
      's.',
      ['trim()', 'spaces and line ends at both ends go away'],
    ],
    'read-int': [
      ['Number', 'makes a number out of the text'],
      '(',
      ['lines[0]', 'one line, as text'],
      ')',
    ],
    width: [
      ['String(n)', 'the number as text'],
      '.',
      ['padStart', 'add spaces in front'],
      '(',
      ['4', 'until it is 4 places wide'],
      ')',
    ],
    fast: [
      'const ',
      ['out', 'a list that collects the lines'],
      ' = [];\nout.',
      ['push', 'adds one line'],
      '(n);\nconsole.log(',
      ['out.join("\\n")', 'all lines as one text'],
      ');',
    ],
  },
  bridge: {
    streams: {
      code: 'readFileSync(0, "utf8")\nconsole.log("hi")\nconsole.error("note")',
      rows: {
        line: { code: 'readFileSync(0, "utf8")', look: 'readFileSync', note: 'Reads all lines at once.' },
        out: { code: 'console.log("hi")', look: 'console.log' },
        err: { code: 'console.error("note")', look: 'console.error' },
      },
    },
    lines: {
      code: 'readFileSync(0, "utf8")',
      rows: {
        kept: { code: 'split("\\n")', look: 'split("\\n")', means: 'gone', note: 'The line end is gone.' },
        trim: { code: 's.trim()', look: 'trim' },
        end: { none: true, instead: 'You already have all lines.' },
      },
    },
    numbers: {
      code: 'const [a, b] = line.split(" ").map(Number);',
      rows: {
        one: { code: 'Number(lines[0])', look: 'Number' },
        two: { code: 'line.split(" ").map(Number)', look: 'map(Number)' },
        bad: { code: 'NaN', look: 'NaN', note: 'No error: "not a number".' },
        then: { none: true, instead: 'No trap: you cut the lines yourself.' },
      },
    },
    printing: {
      code: 'process.stdout.write(String(n))\nconsole.log(a, b)\nconsole.log(String(n).padStart(4));',
      rows: {
        stay: { code: 'process.stdout.write(String(n))', look: 'process.stdout.write', note: 'Takes only text.' },
        between: { code: 'console.log(a, b)', look: 'console.log(a, b)', means: 'auto', note: 'The space comes by itself.' },
        width: { code: 'console.log(String(n).padStart(4));', look: 'padStart' },
      },
    },
    fast: {
      code: 'out.push(1);\nconsole.log(out.join("\\n"));',
      rows: {
        read: { code: 'readFileSync(0)', look: 'readFileSync', note: 'Fast already.' },
        write: { code: 'out.join("\\n")', look: 'join', note: 'One console.log for all lines.' },
        now: { none: true, instead: 'Not needed: console.log hands over at once.' },
      },
    },
  },
  labs: {
    greet: {
      code: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const name = lines[0];
console.log(${BT}Hello, ${'$'}{name}!${BT});
`,
      out: 'Hello, Asha!\n',
    },
    swap: {
      code: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const a = lines[0];
const b = lines[1];
console.log(${BT}${'$'}{b} ${'$'}{a}${BT});
`,
      out: 'Goa Pune\n',
    },
    add: {
      code: prog`
const [a, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log(a + b);
`,
      out: '42\n',
    },
    brackets: {
      code: prog`
console.log("[" + String(42).padStart(4) + "]");
`,
      out: '[  42]\n',
    },
    template: {
      code: prog`
const [a, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log(a * b);
`,
      out: '35\n',
    },
  },
  breaks: {
    judge: {
      code: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
console.log("Your name?");
const name = lines[0];
console.log(${BT}Hello, ${'$'}{name}!${BT});
`,
      line: 2,
      kind: 'wrong',
      shows: 'Your name?\nHello, Asha!\n',
      why: 'A judge gives the input and compares everything you print. "Your name?" was not asked for, so the answer counts as wrong.',
      fix: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const name = lines[0];
console.log(${BT}Hello, ${'$'}{name}!${BT});
`,
      out: 'Hello, Asha!\n',
    },
    greeting: {
      code: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const name = lines[1];
console.log(${BT}Hello, ${'$'}{name}!${BT});
`,
      line: 2,
      kind: 'wrong',
      shows: 'Hello, !\n',
      why: 'Counting starts at 0, so lines[1] is the second line, and there is none.',
      fix: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const name = lines[0];
console.log(${BT}Hello, ${'$'}{name}!${BT});
`,
      out: 'Hello, Asha Rao!\n',
    },
    'text-sum': {
      code: prog`
const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(" ");
console.log(a + b);
`,
      line: 1,
      kind: 'wrong',
      shows: '45\n',
      why: 'a and b are texts, so + puts them side by side. Turn both into numbers with Number.',
      fix: prog`
const [a, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log(a + b);
`,
      out: '9\n',
    },
    'one-space': {
      code: prog`
const a = 3;
const b = 4;
console.log(a, " ", b);
`,
      line: 3,
      kind: 'wrong',
      shows: '3   4\n',
      why: 'A comma already prints a space, and you sent one more in between. That makes three.',
      fix: prog`
const a = 3;
const b = 4;
console.log(a, b);
`,
      out: '3 4\n',
    },
    flush: { none: true, instead: 'console.log hands over at once, so nothing is left behind. Java and Go writers wait for you to say so.' },
  },
  arrange: {
    multiply: {
      before: 'const fs = require("fs");',
      lines: [
        'const [a, b] = fs.readFileSync(0, "utf8").split(" ").map(Number);',
        'const area = a {{*|+|-}} b;',
        'console.log(area);',
      ],
      out: '42\n',
    },
    double: {
      before: 'const fs = require("fs");',
      lines: [
        'let n = Number(fs.readFileSync(0, "utf8"));',
        'n = n * {{2|1|3}};',
        'console.log(n);',
      ],
      out: '42\n',
    },
  },
  makes: {
    welcome: {
      starter: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const city = lines[0];
console.log(${BT}${'$'}{city}${BT});
`,
      idiom: 'Read everything once at the start, then cut it into lines.',
    },
    surname: {
      starter: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const first = lines[0];
const last = lines[1];
console.log(${BT}${'$'}{first} ${'$'}{last}${BT});
`,
      idiom: 'Names such as `first` and `last` make the print line easy to check.',
    },
    area: {
      starter: prog`
const width = 3;
const height = 4;
console.log(width * height);
`,
      idiom: 'Reading and splitting fits on one line, and `Number` does the rest.',
    },
    column: {
      starter: prog`
// This part reads a, b and c.
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(a);
console.log(b);
console.log(c);
`,
      idiom: '`padStart` works on texts only, so `String(a)` comes first.',
    },
    three: {
      starter: prog`
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
// print the sum the fast way
`,
      idiom: 'Collect the lines in a list, then one `console.log(lines.join("\\n"))`.',
    },
  },
  questions: {
  },
}
export default pack
