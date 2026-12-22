import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Bits and bitwise operators in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-bit-row': prog`
n = {=n}   # @start,worth,add
print(n)   # @print
`,
    'pl-bit-combine': prog`
a = {=a}   # @start
b = {=b}   # @start
print(a & b)   # @and
print(a | b)   # @or
print(a ^ b)   # @xor
`,
    'pl-bit-shift': prog`
n = 5   # @start
n = n << 1   # @left
n = n << 2   # @left2
n = n >> 4   # @right
print(n)   # @print
`,
    'pl-bit-masks': prog`
p = 5   # @start
p = p | 2   # @set
p = p & ~4   # @clear
p = p ^ 1   # @flip
print(p & 2)   # @test
`,
    'pl-bit-colour': prog`
color = 0xFF8800   # @start
red = color >> 16   # @red
green = (color >> 8) & 0xFF   # @slide,mask
blue = color & 0xFF   # @blue
print(red, green, blue)   # @print
`,
  },
  syntax: {
    binary: [
      ['0b', 'the next digits are bits'],
      ['1101', '8 + 4 + 0 + 1'],
      '   # 13',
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
      code: 'n = 0b1101\nf"{n:b}"',
      rows: {
        binary: { code: '0b1101', look: '0b1101' },
        hexa: { code: '0xD', look: '0xD' },
        show: { code: 'f"{n:b}"', look: 'f"{n:b}"' },
        zero: { code: '010', look: '010', means: 'error', note: 'An error. Base 8 is written 0o10.' },
      },
    },
    operators: {
      code: 'a & b\na | b\na ^ b\n~a',
      rows: {
        and: { code: 'a & b', look: '&' },
        or: { code: 'a | b', look: '|' },
        xor: { code: 'a ^ b', look: '^' },
        not: { code: '~a', look: '~a' },
        even: { code: 'n & 1 == 0', look: 'n & 1 == 0', means: 'ok', note: 'Works: & goes first.' },
      },
    },
    shifts: {
      code: '1 << 3\n20 >> 2',
      rows: {
        left: { code: '1 << 3', look: '<<' },
        right: { code: '20 >> 2', look: '>>' },
        neg: { code: '-8 >> 1', look: '-8 >> 1', note: 'Gives -4.' },
        plus: { code: '1 << 3 + 1', look: '1 << 3 + 1', means: '16', note: 'Gives 16: + goes first.' },
        far: { code: '1 << 40', look: '1 << 40', means: 'big', note: 'Fine: the row grows.' },
      },
    },
    masks: {
      code: 'p | 4\np & ~4\np ^ 4\np & 4',
      rows: {
        on: { code: 'p | 4', look: '|' },
        off: { code: 'p & ~4', look: '& ~' },
        flip: { code: 'p ^ 4', look: '^' },
        ask: { code: 'p & 4 != 0', look: 'p & 4 != 0' },
      },
    },
    hex: {
      code: '(color >> 8) & 0xFF\nf"{n:x}"',
      rows: {
        part: { code: '(color >> 8) & 0xFF', look: '(color >> 8) & 0xFF' },
        join: { code: '(r << 16) | (g << 8) | b', look: '(r << 16) | (g << 8) | b' },
        show: { code: 'f"{n:x}"', look: '{n:x}' },
      },
    },
  },
  labs: {
    'read-row': {
      code: prog`
n = 0b1010
print(n)
`,
      out: '10\n',
    },
    and: {
      code: prog`
print(6 & 3)
`,
      out: '2\n',
    },
    slide: {
      code: prog`
print(3 << 2)
print(20 >> 2)
`,
      out: '12\n5\n',
    },
    ask: {
      code: prog`
p = 9
print(p & 8)
`,
      out: '8\n',
    },
    green: {
      code: prog`
color = 0x0A1405
print((color >> 8) & 0xFF)
`,
      out: '20\n',
    },
  },
  breaks: {
    octal: {
      code: prog`
seat = 010
print(seat)
`,
      line: 1,
      kind: 'compile',
      shows: '  File "main.py", line 1\n    seat = 010\n           ^\nSyntaxError: leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers',
      match: 'leading zeros',
      why: 'Python refuses a 0 in front, because other languages read it as base 8. Leave the 0 out.',
      fix: prog`
seat = 10
print(seat)
`,
      out: '10\n',
    },
    brackets: { none: true, instead: 'Python works out & before ==, so this line is right.' },
    plus: {
      code: prog`
print(1 << 3 + 1)
`,
      line: 1,
      kind: 'wrong',
      shows: '16\n',
      why: '+ goes before <<, so the bit slides 4 places. Put brackets around the shift.',
      fix: prog`
print((1 << 3) + 1)
`,
      out: '9\n',
    },
    twice: {
      code: prog`
p = 1
p = p + 2
p = p + 2
print(p)
`,
      line: [2, 3],
      kind: 'wrong',
      shows: '5\n',
      why: 'Adding 2 to a row that already has it carries over into the next switch. | leaves a switch that is on alone.',
      fix: prog`
p = 1
p = p | 2
p = p | 2
print(p)
`,
      out: '3\n',
    },
    'no-mask': {
      code: prog`
color = 0x0A1405
print(color >> 8)
`,
      line: 2,
      kind: 'wrong',
      shows: '2580\n',
      why: 'Red is still there, in front of green. & 0xFF keeps only the last 8 bits.',
      fix: prog`
color = 0x0A1405
print((color >> 8) & 0xFF)
`,
      out: '20\n',
    },
  },
  arrange: {
    'take-green': {
      before: 'color = 0x0A1405',
      lines: [
        'color = color >> 8',
        'green = color & {{0xFF|0x0F|8}}',
        'print(green)',
      ],
      out: '20\n',
    },
    'on-then-slide': {
      before: 'p = 1',
      lines: [
        'p = p | {{4|2|8}}',
        'p = p << 1',
        'print(p)',
      ],
      out: '10\n',
    },
  },
  makes: {
    lamps: {
      starter: prog`
# This part reads today.
today = int(input())

code = 100101
print(code + today)
`,
      idiom: 'Long rows get a separator: `0b10_0101`.',
    },
    changed: {
      starter: prog`
# This part reads before and after.
before, after = map(int, input().split())

print(before & after)
`,
      idiom: '`^` is the usual way to ask what changed. An answer of 0 means: nothing.',
    },
    power: {
      starter: prog`
# This part reads n.
n = int(input())

print(n)
`,
      idiom: '`1 << n` for bits; `2 ** n` when you mean a sum.',
    },
    'switch-off': {
      starter: prog`
# This part reads lights.
lights = int(input())

print(lights)
`,
      idiom: 'With a name for the mask it reads like a sentence: `lights & ~KITCHEN`.',
    },
    pack: {
      starter: prog`
# This part reads r, g and b.
r, g, b = map(int, input().split())

print(r | g | b)
`,
      idiom: 'To see the parts again, print in hex: `f"{color:06X}"` shows FF8800.',
    },
  },
  questions: {
    'pb-comb-trace': { code: 'print(9 | 5)' },
    'pb-mask-trace': { code: 'p = 6\np = p ^ 2\nprint(p)' },
  },
}
export default pack
