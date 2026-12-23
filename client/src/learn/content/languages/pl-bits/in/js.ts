import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Bits and bitwise operators in JavaScript. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-bit-row': prog`
const n = {=n};   // @start,worth,add
console.log(n);   // @print
`,
    'pl-bit-combine': prog`
const a = {=a};   // @start
const b = {=b};   // @start
console.log(a & b);   // @and
console.log(a | b);   // @or
console.log(a ^ b);   // @xor
`,
    'pl-bit-shift': prog`
let n = 5;   // @start
n = n << 1;   // @left
n = n << 2;   // @left2
n = n >> 4;   // @right
console.log(n);   // @print
`,
    'pl-bit-masks': prog`
let p = 5;   // @start
p = p | 2;   // @set
p = p & ~4;   // @clear
p = p ^ 1;   // @flip
console.log(p & 2);   // @test
`,
    'pl-bit-colour': prog`
const color = 0xFF8800;   // @start
const red = color >> 16;   // @red
const green = (color >> 8) & 0xFF;   // @slide,mask
const blue = color & 0xFF;   // @blue
console.log(red, green, blue);   // @print
`,
  },
  syntax: {
    binary: [
      ['0b', 'the next digits are bits'],
      ['1101', '8 + 4 + 0 + 1'],
      '   // 13',
    ],
    ops: [
      ['12', '1100'],
      ' ',
      ['&', '1 only where both rows have a 1'],
      ' ',
      ['10', '1010; the answer is 1000'],
    ],
    shift: [
      ['1', 'a single bit'],
      ' ',
      ['<<', 'slide the bits to the left'],
      ' ',
      ['3', 'this many places: gives 8'],
    ],
    mask: [
      ['p', 'the row of switches'],
      ' ',
      ['|', 'keeps every 1 that is already there'],
      ' (',
      ['1 << 3', 'a row with one 1: the switch you want'],
      ')',
    ],
    unpack: [
      '(',
      ['color', 'red, green and blue, 8 bits each'],
      ' ',
      ['>> 8', 'slide green to the right end'],
      ') ',
      ['& 0xFF', 'keep only the last 8 bits'],
    ],
  },
  bridge: {
    writing: {
      code: 'const n = 0b1101;\nn.toString(2);',
      rows: {
        binary: { code: '0b1101', look: '0b1101' },
        hexa: { code: '0xD', look: '0xD' },
        show: { code: 'n.toString(2)', look: 'toString(2)' },
        zero: { code: '010', look: '010', means: '8', note: 'Gives 8 in old-style code, an error in strict mode.' },
      },
    },
    operators: {
      code: 'a & b\na | b\na ^ b\n~a',
      rows: {
        and: { code: 'a & b', look: '&' },
        or: { code: 'a | b', look: '|' },
        xor: { code: 'a ^ b', look: '^' },
        not: { code: '~a', look: '~a' },
        even: { code: 'n & 1 == 0', look: 'n & 1 == 0', means: 'bad', note: 'Wrong: == goes first. Write (n & 1) == 0.' },
      },
    },
    shifts: {
      code: '1 << 3\n20 >> 2',
      rows: {
        left: { code: '1 << 3', look: '<<' },
        right: { code: '20 >> 2', look: '>>' },
        neg: { code: '-8 >>> 1', look: '>>>', note: '>> gives -4. >>> fills with zeros instead.' },
        plus: { code: '1 << 3 + 1', look: '1 << 3 + 1', means: '16', note: 'Gives 16: + goes first.' },
        far: { code: '1 << 40', look: '1 << 40', means: '256', note: 'Gives 256: only 40 - 32 = 8 places count.' },
      },
    },
    masks: {
      code: 'p | 4\np & ~4\np ^ 4\np & 4',
      rows: {
        on: { code: 'p | 4', look: '|' },
        off: { code: 'p & ~4', look: '& ~' },
        flip: { code: 'p ^ 4', look: '^' },
        ask: { code: '(p & 4) != 0', look: '(p & 4) != 0' },
      },
    },
    hex: {
      code: '(color >> 8) & 0xFF\nn.toString(16)',
      rows: {
        part: { code: '(color >> 8) & 0xFF', look: '(color >> 8) & 0xFF' },
        join: { code: '(r << 16) | (g << 8) | b', look: '(r << 16) | (g << 8) | b' },
        show: { code: 'n.toString(16)', look: 'toString(16)' },
      },
    },
  },
  labs: {
    'read-row': {
      code: prog`
const n = 0b1010;
console.log(n);
`,
      out: '10\n',
    },
    and: {
      code: prog`
console.log(6 & 3);
`,
      out: '2\n',
    },
    slide: {
      code: prog`
console.log(3 << 2);
console.log(20 >> 2);
`,
      out: '12\n5\n',
    },
    ask: {
      code: prog`
const p = 9;
console.log(p & 8);
`,
      out: '8\n',
    },
    green: {
      code: prog`
const color = 0x0A1405;
console.log((color >> 8) & 0xFF);
`,
      out: '20\n',
    },
  },
  breaks: {
    octal: {
      code: prog`
const seat = 010;
console.log(seat);
`,
      line: 1,
      kind: 'wrong',
      shows: '8\n',
      why: 'A 0 in front switches to base 8, where 10 means eight. Leave the 0 out.',
      fix: prog`
const seat = 10;
console.log(seat);
`,
      out: '10\n',
    },
    brackets: {
      code: prog`
const n = 6;
console.log(n & 1 == 0);
`,
      line: 2,
      kind: 'wrong',
      shows: '0\n',
      why: '== goes before &, so it asks whether 1 equals 0, and combines that "no" with n. Put brackets around n & 1.',
      fix: prog`
const n = 6;
console.log((n & 1) == 0);
`,
      out: 'true\n',
    },
    plus: {
      code: prog`
console.log(1 << 3 + 1);
`,
      line: 1,
      kind: 'wrong',
      shows: '16\n',
      why: '+ goes before <<, so the bit slides 4 places. Put brackets around the shift.',
      fix: prog`
console.log((1 << 3) + 1);
`,
      out: '9\n',
    },
    twice: {
      code: prog`
let p = 1;
p = p + 2;
p = p + 2;
console.log(p);
`,
      line: [2, 3],
      kind: 'wrong',
      shows: '5\n',
      why: 'Adding 2 to a row that already has it carries over into the next switch. | leaves a switch that is on alone.',
      fix: prog`
let p = 1;
p = p | 2;
p = p | 2;
console.log(p);
`,
      out: '3\n',
    },
    'no-mask': {
      code: prog`
const color = 0x0A1405;
console.log(color >> 8);
`,
      line: 2,
      kind: 'wrong',
      shows: '2580\n',
      why: 'Red is still there, in front of green. & 0xFF keeps only the last 8 bits.',
      fix: prog`
const color = 0x0A1405;
console.log((color >> 8) & 0xFF);
`,
      out: '20\n',
    },
  },
  arrange: {
    'take-green': {
      before: 'let color = 0x0A1405;',
      lines: [
        'color = color >> 8;',
        'const green = color & {{0xFF|0x0F|8}};',
        'console.log(green);',
      ],
      out: '20\n',
    },
    'on-then-slide': {
      before: 'let p = 1;',
      lines: [
        'p = p | {{4|2|8}};',
        'p = p << 1;',
        'console.log(p);',
      ],
      out: '10\n',
    },
  },
  makes: {
    lamps: {
      starter: prog`
// This part reads today.
const today = Number(require("fs").readFileSync(0, "utf8"));

const code = 100101;
console.log(code + today);
`,
      idiom: 'Long rows get a separator: `0b10_0101`.',
    },
    changed: {
      starter: prog`
// This part reads before and after.
const [before, after] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(before & after);
`,
      idiom: '`^` is the usual way to ask what changed. An answer of 0 means: nothing.',
    },
    power: {
      starter: prog`
// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

console.log(n);
`,
      idiom: '`1 << n` for bits, up to 30 places; `2 ** n` when you mean a sum.',
    },
    'switch-off': {
      starter: prog`
// This part reads lights.
const lights = Number(require("fs").readFileSync(0, "utf8"));

console.log(lights);
`,
      idiom: 'With a name for the mask it reads like a sentence: `lights & ~KITCHEN`.',
    },
    pack: {
      starter: prog`
// This part reads r, g and b.
const [r, g, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log(r | g | b);
`,
      idiom: 'To see the parts again: `color.toString(16)` shows ff8800.',
    },
  },
  questions: {
    'pb-comb-trace': { code: 'console.log(9 | 5);' },
    'pb-mask-trace': { code: 'let p = 6;\np = p ^ 2;\nconsole.log(p);' },
  },
}
export default pack
