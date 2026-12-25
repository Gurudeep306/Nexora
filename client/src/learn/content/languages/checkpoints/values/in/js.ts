import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'js',
  starter: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const place = lines[0];
console.log(place);
`,
  idioms: {
    read: 'Take the parts of a line apart in one go: `const [bill, people] = …`.',
    share: '`Math.trunc` cuts the fraction off, because `/` always keeps it.',
    tip: 'Keep the exact number, and call `toFixed(2)` only when printing.',
    tidy: '`toFixed(2).padStart(10)`: first the digits, then the width.',
    notes: 'Take the notes off step by step: `amount %= 500`.',
    secret: '`codePointAt` and `String.fromCodePoint` go between a letter and its number.',
  },
  tasks: {
    notes: {
      starter: prog`
let amount = Number(require("fs").readFileSync(0, "utf8"));
console.log(amount);
`,
    },
    secret: {
      starter: prog`
const [letter, word] = require("fs").readFileSync(0, "utf8").split(" ");
const k = Number(word);
console.log(letter, k);
`,
    },
  },
  questions: {
    copy: { code: 'let a = {=a};\nlet b = a;\na = a + {=c};\nconsole.log(b, a);' },
    bits: { code: 'const a = {=a};\nconst b = {=b};\nconsole.log(a & b, a | b, a ^ b);' },
    average: { code: 'const a = {=a};\nconst b = {=b};\nconst average = a + b / 2;\nconsole.log(average);', line: 3, fix: 'const average = (a + b) / 2;', why: '`/` goes before `+`, so only `b` is halved. Brackets make the sum come first.' },
    join: { code: 'const a = "{=a}";\nconst b = "{=b}";\nconsole.log(a + b);' },
    update: { code: 'let x = {=x};\nlet y = x * 2;\nx = y - 1;\ny = y + x;\nconsole.log(x, y);' },
    'read-two': {
      code: 'const line = require("fs").readFileSync(0, "utf8").trim();\nconst [a, b] = line.split(" ");\nconsole.log(a + b);',
      line: [2, 3],
      fix: 'const [a, b] = line.split(" ").map(Number);',
      why: 'What is read is text, and `+` puts two texts together. Turn both into numbers as you read them.',
    },
    divide: { code: 'const a = {=a};\nconst b = {=b};\nconsole.log(Math.trunc(a / b), a % b);' },
    letter: { code: 'let code = "{=a}".codePointAt(0);\ncode = code + {=k};\nconsole.log(String.fromCodePoint(code));' },
    equal: { code: 'const a = {=a};\nconst b = {=b};\nconsole.log(a + b === {=s});', prints: ['false\n', 'true\n'] },
    shift: { code: 'const n = {=n};\nconsole.log(n << {=k}, n >> 1);' },
  },
}
export default pack
