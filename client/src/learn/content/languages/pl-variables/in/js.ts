import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Variables, values and types in JavaScript. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-var-copy': prog`
let age = 19;   // @make
const copy = age;   // @copy
age = 30;   // @change
console.log(age, copy);   // @print
`,
    'pl-var-swap': prog`
let a = {=a};   // @start
let b = {=b};
const temp = a;   // @save
a = b;   // @move
b = temp;   // @back
console.log(a, b);   // @print
`,
    'pl-var-types': prog`
const age = 19;   // @age
const price = 99.5;   // @price
const name = "Asha";   // @name
const passed = true;   // @passed
`,
    'pl-var-locked': prog`
const SEATS = 72;   // @make
console.log(SEATS);   // @read
SEATS = 80;   // @change
console.log(SEATS);   // @end
`,
    'pl-var-names': prog`
const bestScore = 92;   // @good
const 2nd_score = 85;   // @digit
const best score = 92;   // @space
const return = 90;   // @kept
`,
  },
  syntax: {
    make: [
      ['let', 'makes a new name'],
      ' ',
      ['age', 'the name you choose'],
      ' ',
      ['=', 'makes the name mean the value on the right'],
      ' ',
      ['19', 'the value, worked out first'],
      [';', 'ends the statement'],
    ],
    update: [
      ['total', 'the same name again: its value is replaced'],
      ' ',
      ['=', 'store; it does not ask "are they equal?"'],
      ' ',
      ['total + 5', 'worked out first, with the old value'],
      [';', 'ends the statement'],
    ],
    typed: [
      'const ',
      ['price', 'the name'],
      ' = ',
      ['99.5', 'a number; whole and decimal share one type'],
      ';',
    ],
    constant: [
      ['const', 'the name can never be given another value'],
      ' ',
      ['SEATS', 'the name in capitals: it never changes'],
      ' = ',
      ['72', 'the value it keeps'],
      ';',
    ],
    name: [
      'const ',
      ['bestScore', 'says what it holds; capitals join the words'],
      ' = ',
      ['92', 'the value'],
      ';',
    ],
  },
  bridge: {
    idea: {
      code: 'let age = 19;\nage = 20;\nconsole.log(age);',
      rows: {
        make: { code: 'let age = 19;', look: 'let x = 1', note: 'const instead of let, when it will not change.' },
        change: { code: 'age = 20;', look: 'x = 2' },
        show: { code: 'console.log(age);', look: 'console.log' },
      },
    },
    declare: {
      code: 'total = total + 5;\ntotal += 5;\ntotal++;',
      rows: {
        add: { code: 'total += 5;', look: 'x += 5' },
        one: { code: 'total++;', look: 'x++' },
        empty: { code: 'let total;', look: 'let x', means: 'undefined', note: 'It holds undefined until you store something.' },
      },
    },
    types: {
      code: 'const age = 19;\nconst price = 99.5;\nconst name = "Asha";\nconst passed = true;',
      rows: {
        whole: { code: 'number', look: 'number', note: 'One type for whole and decimal numbers.' },
        decimal: { code: 'number', look: 'number', note: 'The same type as whole numbers.' },
        text: { code: 'string', look: 'string' },
        truth: { code: 'true, false', look: 'true' },
        infer: { code: 'let age = 19;', look: 'let x = 1', means: 'loose', note: 'The type belongs to the value. age = "old" is allowed next.' },
      },
    },
    constants: {
      code: 'const SEATS = 72;\nconsole.log(SEATS);',
      rows: {
        make: { code: 'const SEATS = 72;', look: 'const X' },
        change: { code: 'TypeError: Assignment to constant variable.', look: 'TypeError: Assignment to constant variable.', note: 'Stops on that line, while running.' },
      },
    },
    names: {
      code: 'const bestScore = 92;\nconst MAX_SCORE = 100;',
      rows: {
        var: { code: 'bestScore', look: 'bestScore' },
        const: { code: 'MAX_SCORE', look: 'MAX_SCORE' },
        case: { code: 'score, Score', look: 'score, Score', note: 'Two different names, in every language.' },
      },
    },
  },
  labs: {
    copy: {
      code: prog`
let a = 5;
const b = a;
a = 9;
console.log(a, b);
`,
      out: '9 5\n',
    },
    trace: {
      code: prog`
let x = 3;
x = x + 4;
x = x * 2;
console.log(x);
`,
      out: '14\n',
    },
    'number-or-text': {
      code: prog`
console.log(1 + 1);
console.log("1 + 1");
`,
      out: '2\n1 + 1\n',
    },
    'one-place': {
      code: prog`
const PRICE = 50;
console.log(PRICE * 2);
console.log(PRICE * 5);
`,
      out: '100\n250\n',
    },
    capitals: {
      code: prog`
const SCORE = 100;
const score = 64;
console.log(score);
console.log(SCORE);
`,
      out: '64\n100\n',
    },
  },
  breaks: {
    quoted: {
      code: prog`
const age = 19;
console.log("age");
`,
      line: 2,
      kind: 'wrong',
      shows: 'age\n',
      why: 'In quotes, age is just three letters. Without quotes it means the value.',
      fix: prog`
const age = 19;
console.log(age);
`,
      out: '19\n',
    },
    lost: {
      code: prog`
let a = 5;
let b = 9;
a = b;
b = a;
console.log(a, b);
`,
      line: [3, 4],
      kind: 'wrong',
      shows: '9 9\n',
      why: 'The first line overwrites a, so its 5 is gone. The second line copies 9 back into b. Save one value first.',
      fix: prog`
let a = 5;
let b = 9;
const temp = a;
a = b;
b = temp;
console.log(a, b);
`,
      out: '9 5\n',
    },
    'wrong-type': {
      code: prog`
const age = "19";
console.log(age + 1);
`,
      line: 1,
      kind: 'wrong',
      shows: '191\n',
      why: '"19" is text, and + joins text: "19" and 1 become 191. Leave the quotes off for a number.',
      fix: prog`
const age = 19;
console.log(age + 1);
`,
      out: '20\n',
    },
    change: {
      code: prog`
const SEATS = 72;
SEATS = 80;
console.log(SEATS);
`,
      line: 2,
      kind: 'runtime',
      shows: 'main.js:2\nSEATS = 80;\n      ^\n\nTypeError: Assignment to constant variable.',
      match: 'Assignment to constant variable',
      why: 'A constant keeps its first value. The language protects it from you. Remove the line, or make it an ordinary variable.',
      fix: prog`
const SEATS = 72;
console.log(SEATS);
`,
      out: '72\n',
    },
    kept: {
      code: prog`
const return = 90;
console.log(return * 2);
`,
      line: [1, 2],
      kind: 'compile',
      shows: 'main.js:1\nconst return = 90;\n      ^^^^^^\n\nSyntaxError: Unexpected token \'return\'',
      match: 'Unexpected token',
      why: 'return is one of the language\'s own words, so it can\'t be a name. Write returnFare.',
      fix: prog`
const returnFare = 90;
console.log(returnFare * 2);
`,
      out: '180\n',
    },
  },
  arrange: {
    buses: {
      before: 'const SEATS = 40;',
      lines: [
        'let buses = 3;',
        'buses = buses + {{1|3|4}};',
        'console.log(SEATS * buses);',
      ],
      out: '160\n',
    },
    swap: {
      before: 'let a = 5;\nlet b = 9;',
      lines: [
        'const temp = a;',
        'a = b;',
        'b = {{temp|a|b}};',
        'console.log(a, b);',
      ],
      out: '9 5\n',
    },
  },
  makes: {
    apples: {
      starter: prog`
// This part reads apples.
let apples = Number(require("fs").readFileSync(0, "utf8"));

console.log(apples);
// add 5 to apples, then print it again
`,
      idiom: '`apples += 5` says the same, shorter. Most programmers write it that way.',
    },
    rotate: {
      starter: prog`
// This part reads a, b and c.
let [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

// your code here
console.log(a, b, c);
`,
      idiom: '`[a, b, c] = [b, c, a];` does it in one line, with no temp.',
    },
    'half-rupee': {
      starter: prog`
// This part reads price.
const price = Number(require("fs").readFileSync(0, "utf8"));

// your code here
console.log(price);
`,
      idiom: 'Nothing to say: every ordinary number here has the same type.',
    },
    'bigger-bus': {
      starter: prog`
const SEATS = 40;
// This part reads buses.
const buses = Number(require("fs").readFileSync(0, "utf8"));

console.log(SEATS);
console.log(SEATS * 2);
console.log(SEATS * buses);
`,
      idiom: 'Fixed numbers like this one are often written in capitals at the top of the file.',
    },
    room: {
      starter: prog`
// This part reads length and width.
const [length, width] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(length * width);
// your code here
`,
      idiom: 'In a longer program, give the result a name too: `perimeter` says more than the sum does.',
    },
  },
  questions: {
    'pv-idea-copy': { code: 'let x = 1;\nconst y = x;\nx = 5;\nconsole.log(y);' },
    'pv-idea-order': { code: 'age = age + 1;' },
    'pv-dec-trace': { code: 'let n = 10;\nn = n - 3;\nn = n * n;\nconsole.log(n);' },
    'pv-types-static': { answer: 0, miss: ['', 'In your language the type belongs to the value. The name takes any.'], explain: 'The type belongs to the value, not to the name. The name can hold a number now and text later.' },
  },
}
export default pack
