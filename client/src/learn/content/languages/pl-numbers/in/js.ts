import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Numbers and arithmetic in JavaScript. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-num-limit': prog`
let n = 9007199254740991;   // @start
n = n + 1;   // @one
n = n + 1;   // @two
console.log(n);   // @print
`,
    'pl-num-share': prog`
const sweets = {=sweets};   // @start
const bags =   // @group,bags
  Math.trunc(sweets / {=bag});   // @group,bags
const left = sweets % {=bag};   // @left
console.log(bags, left);   // @print
`,
    'pl-num-stored': prog`
const a = 0.1;   // @a
const b = 0.2;   // @b
const total = a + b;   // @sum
console.log(total == 0.3);   // @want,compare
`,
    'pl-num-order': prog`
console.log(2 + 3 * 4);   // @plain,times,plus
console.log((2 + 3) * 4);   // @brackets,inside,then
`,
    'pl-num-convert': prog`
const x = 3.99;   // @start
Math.trunc(x)   // @cut
Math.round(x)   // @round
Number("42")   // @text
`,
  },
  syntax: {
    big: [
      'const ',
      ['views', 'the name'],
      ' = ',
      ['9007199254740993', 'too big for an ordinary number to hold exactly'],
      ['n', 'makes it a BigInt: whole, any size'],
      ';',
    ],
    divide: [
      ['Math.trunc', 'cuts off everything after the point'],
      '(',
      ['17 / 5', '3.4'],
      ')',
      '\n',
      ['17 % 5', 'what is left over: 2'],
    ],
    'round-print': [
      'console.log(',
      ['x', 'the value; it does not change itself'],
      '.',
      ['toFixed', 'makes text with a fixed number of digits'],
      '(',
      ['2', 'two digits after the point'],
      '));',
    ],
    order: [
      ['(', 'brackets first, always'],
      ['40 * 3', 'then * and /'],
      ' + ',
      ['25', 'then + and -'],
      ')',
      ' * ',
      ['2', 'last here, because of the brackets'],
    ],
    cut: [
      ['Math.trunc', 'cuts off everything after the point'],
      '(',
      ['x', 'a decimal: 3.99 becomes 3'],
      ')',
    ],
  },
  bridge: {
    limits: {
      code: 'const seats = 72;\nconst views = 9007199254740993n;',
      rows: {
        usual: { code: 'number', look: 'number', note: 'Exact up to about 9 quadrillion.' },
        big: { code: 'BigInt', look: 'BigInt', note: 'Don\'t mix it with ordinary numbers in one sum.' },
        past: { code: 'loses digits', look: 'loses digits', note: 'The last digits quietly become wrong.' },
      },
    },
    division: {
      code: 'Math.trunc(7 / 2)\n7 / 2\n-7 % 2',
      rows: {
        whole: { code: 'Math.trunc(7 / 2)', look: 'Math.trunc' },
        slash: { code: '7 / 2', look: '7 / 2', means: '3.5', note: 'Gives 3.5.' },
        minus: { code: '-7 % 2', look: '-7 % 2', means: 'trunc', note: 'Gives -1: the answer takes the sign of the 7.' },
      },
    },
    decimals: {
      code: 'console.log(x.toFixed(2));',
      rows: {
        type: { code: 'number', look: 'number' },
        two: { code: 'console.log(x.toFixed(2));', look: 'toFixed', note: 'The result is text, not a number.' },
        near: { code: 'Math.abs(a - b) < 1e-9', look: 'Math.abs' },
      },
    },
    operators: {
      code: '5 ** 2\nMath.sqrt(25)',
      rows: {
        power: { code: '5 ** 2', look: '**' },
        root: { code: 'Math.sqrt(25)', look: 'Math.sqrt' },
        caret: { code: '5 ^ 2', look: '5 ^ 2', note: 'Not a power: it gives 7. It works on bits, the next stop.' },
      },
    },
    conversions: {
      code: 'Math.trunc(x)\nMath.round(x)\nNumber("42")',
      rows: {
        cut: { code: 'Math.trunc(x)', look: 'Math.trunc(x)' },
        round: { code: 'Math.round(x)', look: 'Math.round(x)', note: 'Math.round(-2.5) gives -2: halves go up.' },
        back: { none: true, instead: 'Not needed: whole and decimal numbers are one type.' },
        text: { code: 'Number("42")', look: 'Number("42")', note: 'Gives NaN, "not a number", when it fails.' },
      },
    },
  },
  labs: {
    limit: {
      code: prog`
let n = 9007199254740991;
n = n + 2;
console.log(n);
`,
      out: '9007199254740992\n',
      ask: { q: 'This is the largest whole number JavaScript counts exactly, plus 2. What is printed?', options: ['9007199254740993', '9007199254740992', '0', 'An error'], answer: 1, miss: ['That is right on paper, but the last digit has no room.', '', 'A number here never starts again at 0.', 'Nothing warns you. The nearest number is simply kept.'], why: 'The right answer ends in 993, but there is no room for that last digit. JavaScript keeps the nearest number it can store.' },
    },
    share: {
      code: prog`
console.log(Math.trunc(23 / 4));
console.log(23 % 4);
`,
      out: '5\n3\n',
      ask: { miss: ['`Math.trunc` drops what is after the point, and % gives the rest.', '', 'A whole division never rounds up.', 'The count of full shares comes first, then the rest.'] },
    },
    equal: {
      code: prog`
const a = 0.1;
const b = 0.2;
console.log(a + b == 0.3);
`,
      out: 'false\n',
    },
    'left-to-right': {
      code: prog`
console.log(10 - 4 - 3);
console.log(2 + 6 * 5);
`,
      out: '3\n32\n',
    },
    cut: {
      code: prog`
const x = 3.99;
const y = -3.99;
console.log(Math.trunc(x), Math.trunc(y));
`,
      out: '3 -3\n',
    },
  },
  breaks: {
    'too-big': {
      code: prog`
const a = 123456789;
const b = 987654321;
console.log(a * b);
`,
      line: [3, 1, 2],
      kind: 'wrong',
      shows: '121932631112635260\n',
      why: 'The last digits are wrong: an ordinary number keeps only about 16 digits. BigInt keeps them all.',
      fix: prog`
const a = 123456789n;
const b = 987654321n;
console.log(String(a * b));
`,
      out: '121932631112635269\n',
    },
    half: {
      code: prog`
console.log(7 / 2);
`,
      line: 1,
      kind: 'wrong',
      shows: '3.5\n',
      why: '/ always keeps the fraction here. You asked for whole pairs, so cut the fraction off with Math.trunc.',
      fix: prog`
console.log(Math.trunc(7 / 2));
`,
      out: '3\n',
    },
    money: {
      code: prog`
const price = 1.1;
console.log(price * 3);
`,
      line: [1, 2],
      kind: 'wrong',
      shows: '3.3000000000000003\n',
      why: '1.1 can\'t be stored exactly, and multiplying makes the tiny error visible. Count money in paise, as whole numbers.',
      fix: prog`
const paise = 110;
console.log(paise * 3);
`,
      out: '330\n',
    },
    caret: {
      code: prog`
console.log(5 ^ 2);
`,
      line: 1,
      kind: 'wrong',
      shows: '7\n',
      why: '^ looks like a power sign, but it combines bits. To square a number, multiply it by itself.',
      fix: prog`
console.log(5 * 5);
`,
      out: '25\n',
    },
    late: {
      code: prog`
console.log(Number("72,5"));
`,
      line: 1,
      kind: 'wrong',
      shows: 'NaN\n',
      why: 'Number() doesn\'t know a decimal comma, so it gives NaN: "not a number". Write a point.',
      fix: prog`
console.log(Number("72.5"));
`,
      out: '72.5\n',
    },
  },
  arrange: {
    average: {
      before: 'const a = 70;\nconst b = 85;',
      lines: [
        'const total = a + b;',
        'const average = total {{/|%|*}} 2;',
        'console.log(average);',
      ],
      out: '77.5\n',
    },
    digits: {
      before: 'const n = 472;',
      lines: [
        'const last = n % {{10|100|2}};',
        'const rest = Math.trunc(n / 10);',
        'console.log(rest, last);',
      ],
      out: '47 2\n',
      free: [[0, 1]],
    },
  },
  makes: {
    chain: {
      starter: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

console.log(3 ** n);
`,
      idiom: 'Use `BigInt` from start to end. Turning an ordinary number into one comes too late.',
    },
    hours: {
      starter: prog`
// This part reads minutes.
const minutes = Number(require("fs").readFileSync(0, "utf8"));

console.log(minutes);
`,
      idiom: '`Math.floor` is seen more often here. Below zero, `Math.trunc` is the one that cuts.',
    },
    average: {
      starter: prog`
// This part reads a, b and c.
const [a, b, c] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(a + b + c);
`,
      idiom: 'Round only when you print. Keep the full value for every sum that follows.',
    },
    'two-orders': {
      starter: prog`
// This part reads price and delivery.
const [price, delivery] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(price * 3 + delivery * 2);
`,
      idiom: 'Give the order a name first, `order = price * 3 + delivery`, then print `order * 2`. No brackets needed.',
    },
    percent: {
      starter: prog`
// This part reads right and total.
const [right, total] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(right / total);
`,
      idiom: '`Math.round` instead of `Math.trunc` gives the nearest percent.',
    },
  },
  questions: {
    'pn-int-size': { answer: 3, miss: ['An ordinary number counts exactly up to 9 quadrillion.', 'An ordinary number has plenty of room for it.', 'One number is enough.', ''], explain: '8 billion is far below the 9 quadrillion that an ordinary number counts exactly.' },
    'pn-div-clock': { code: 'console.log((9 + 5) % 12);' },
    'pn-div-even': { miss: ['That is true only for 0: here `/` keeps the fraction, so 4 / 2 is 2.', '', 'A remainder of a division by 2 is 0 or 1, never 2.', 'Twice any number is even, also twice 3.'] },
    'pn-op-trace': { code: 'console.log(20 - 2 * (3 + 4));' },
  },
}
export default pack
