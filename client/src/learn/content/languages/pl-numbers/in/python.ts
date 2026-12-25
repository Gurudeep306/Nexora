import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Numbers and arithmetic in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-num-limit': prog`
n = 2147483646   # @start
n = n + 1   # @one
n = n + 1   # @two
print(n)   # @print
`,
    'pl-num-share': prog`
sweets = {=sweets}   # @start
bags = sweets // {=bag}   # @group,bags
left = sweets % {=bag}   # @left
print(bags, left)   # @print
`,
    'pl-num-stored': prog`
a = 0.1   # @a
b = 0.2   # @b
total = a + b   # @sum
print(total == 0.3)   # @want,compare
`,
    'pl-num-order': prog`
print(2 + 3 * 4)   # @plain,times,plus
print((2 + 3) * 4)   # @brackets,inside,then
`,
    'pl-num-convert': prog`
x = 3.99   # @start
int(x)   # @cut
round(x)   # @round
int("42")   # @text
`,
  },
  syntax: {
    big: [
      ['views', 'the name'],
      ' = ',
      ['3_000_000_000', 'any size works; the _ only helps you read'],
    ],
    divide: [
      ['17', 'what is shared'],
      ' ',
      ['//', 'divide, keep only the whole part'],
      ' ',
      ['5', 'into groups of this size'],
      '\n',
      ['17 % 5', 'what is left over: 2'],
    ],
    'round-print': [
      'print(',
      ['f', 'text with gaps to fill'],
      '"{',
      ['x', 'the value; it does not change itself'],
      ':',
      ['.2f', 'two digits after the point'],
      '}")',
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
      ['int', 'makes a whole number'],
      '(',
      ['x', 'a decimal: 3.99 becomes 3'],
      ')',
    ],
  },
  bridge: {
    limits: {
      code: 'seats = 72\nviews = 3000000000',
      rows: {
        usual: { code: 'int', look: 'int', means: 'any', note: 'No limit but memory.' },
        big: { none: true, instead: 'Not needed: int grows by itself.' },
        past: { none: true, instead: 'Never happens: there is no limit to go past.' },
      },
    },
    division: {
      code: '7 // 2\n7 / 2\n-7 % 2',
      rows: {
        whole: { code: '7 // 2', look: '//' },
        slash: { code: '7 / 2', look: '7 / 2', means: '3.5', note: 'Gives 3.5.' },
        minus: { code: '-7 % 2', look: '-7 % 2', means: 'floor', note: 'Gives 1: the answer takes the sign of the 2.' },
      },
    },
    decimals: {
      code: 'print(f"{x:.2f}")',
      rows: {
        type: { code: 'float', look: 'float', note: 'The same 64 bits other languages call double.' },
        two: { code: 'print(f"{x:.2f}")', look: 'f"{x:.2f}"' },
        near: { code: 'math.isclose(a, b)', look: 'isclose', note: 'Needs import math.' },
      },
    },
    operators: {
      code: '5 ** 2\nmath.sqrt(25)',
      rows: {
        power: { code: '5 ** 2', look: '**' },
        root: { code: 'math.sqrt(25)', look: 'math.sqrt' },
        caret: { code: '5 ^ 2', look: '5 ^ 2', note: 'Not a power: it gives 7. It works on bits, the next stop.' },
      },
    },
    conversions: {
      code: 'int(x)\nround(x)\nfloat(n)\nint("42")',
      rows: {
        cut: { code: 'int(x)', look: 'int(x)' },
        round: { code: 'round(x)', look: 'round(x)', means: 'even', note: 'round(2.5) gives 2: halves go to the even neighbour.' },
        back: { code: 'float(n)', look: 'float(n)' },
        text: { code: 'int("42")', look: 'int("42")' },
      },
    },
  },
  labs: {
    limit: {
      code: prog`
n = 2147483647
n = n + 1
print(n)
`,
      out: '2147483648\n',
      ask: { options: ['-2147483648', '0', '2147483648', 'An error'], answer: 2, miss: ['That happens in types of 32 bits. A Python int grows.', 'A Python int grows. It never starts again.', '', 'There is no limit to break.'], why: 'A Python int takes as many digits as it needs. There is no largest one.' },
    },
    share: {
      code: prog`
print(23 // 4)
print(23 % 4)
`,
      out: '5\n3\n',
      ask: { miss: ['// drops what is after the point, and % gives the rest.', '', 'A whole division never rounds up.', 'The count of full shares comes first, then the rest.'] },
    },
    equal: {
      code: prog`
a = 0.1
b = 0.2
print(a + b == 0.3)
`,
      out: 'False\n',
      ask: { options: ['True', 'False', '0.3', 'An error'] },
    },
    'left-to-right': {
      code: prog`
print(10 - 4 - 3)
print(2 + 6 * 5)
`,
      out: '3\n32\n',
    },
    cut: {
      code: prog`
x = 3.99
y = -3.99
print(int(x), int(y))
`,
      out: '3 -3\n',
    },
  },
  breaks: {
    'too-big': { none: true, instead: 'Python can\'t make this mistake: its whole numbers grow as large as they need to.' },
    half: {
      code: prog`
print(7 / 2)
`,
      line: 1,
      kind: 'wrong',
      shows: '3.5\n',
      why: '/ always keeps the fraction here. You asked for whole pairs, so use //.',
      fix: prog`
print(7 // 2)
`,
      out: '3\n',
    },
    money: {
      code: prog`
price = 1.1
print(price * 3)
`,
      line: [1, 2],
      kind: 'wrong',
      shows: '3.3000000000000003\n',
      why: '1.1 can\'t be stored exactly, and multiplying makes the tiny error visible. Count money in paise, as whole numbers.',
      fix: prog`
paise = 110
print(paise * 3)
`,
      out: '330\n',
    },
    caret: {
      code: prog`
print(5 ^ 2)
`,
      line: 1,
      kind: 'wrong',
      shows: '7\n',
      why: '^ looks like a power sign, but it combines bits. To square a number, multiply it by itself.',
      fix: prog`
print(5 * 5)
`,
      out: '25\n',
    },
    late: {
      code: prog`
print(int("72.5"))
`,
      line: 1,
      kind: 'runtime',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 1, in <module>\n    print(int("72.5"))\n          ~~~^^^^^^^^\nValueError: invalid literal for int() with base 10: \'72.5\'',
      match: 'ValueError',
      why: 'int() reads only whole numbers from text. float() reads decimals.',
      fix: prog`
print(float("72.5"))
`,
      out: '72.5\n',
    },
  },
  arrange: {
    average: {
      before: 'a = 70\nb = 85',
      lines: [
        'total = a + b',
        'average = total {{/|//|%}} 2',
        'print(average)',
      ],
      out: '77.5\n',
    },
    digits: {
      before: 'n = 472',
      lines: [
        'last = n % {{10|100|2}}',
        'rest = n // 10',
        'print(rest, last)',
      ],
      out: '47 2\n',
      free: [[0, 1]],
    },
  },
  makes: {
    chain: {
      starter: prog`
# This part reads n.
n = int(input())

print(3.0 ** n)
`,
      idiom: 'Nothing special: an `int` grows as far as it has to.',
    },
    hours: {
      starter: prog`
# This part reads minutes.
minutes = int(input())

print(minutes)
`,
      idiom: '`divmod(minutes, 60)` gives both answers at once.',
    },
    average: {
      starter: prog`
# This part reads a, b and c.
a, b, c = map(float, input().split())

print(a + b + c)
`,
      idiom: 'Round only when you print. Keep the full value for every sum that follows.',
    },
    'two-orders': {
      starter: prog`
# This part reads price and delivery.
price, delivery = map(int, input().split())

print(price * 3 + delivery * 2)
`,
      idiom: 'Give the order a name first, `order = price * 3 + delivery`, then print `order * 2`. No brackets needed.',
    },
    percent: {
      starter: prog`
# This part reads right and total.
right, total = map(int, input().split())

print(right / total)
`,
      idiom: 'To show a share as percent, there is a format: `f"{right / total:.0%}"`. It rounds.',
    },
  },
  questions: {
    'pn-int-size': { answer: 3, miss: ['A Python int has no largest value.', 'A Python int has no largest value.', 'One int holds a number of any length.', ''], explain: 'A Python int grows as needed, so no special type is required.' },
    'pn-div-clock': { code: 'print((9 + 5) % 12)' },
    'pn-div-even': { miss: ['That is true only for 0: here `/` keeps the fraction, so 4 / 2 is 2.', '', 'A remainder of a division by 2 is 0 or 1, never 2.', 'Twice any number is even, also twice 3.'] },
    'pn-op-trace': { code: 'print(20 - 2 * (3 + 4))' },
  },
}
export default pack
