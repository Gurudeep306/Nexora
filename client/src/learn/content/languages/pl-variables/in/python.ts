import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Variables, values and types in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-var-copy': prog`
age = 19   # @make
copy = age   # @copy
age = 30   # @change
print(age, copy)   # @print
`,
    'pl-var-swap': prog`
a = {=a}   # @start
b = {=b}
temp = a   # @save
a = b   # @move
b = temp   # @back
print(a, b)   # @print
`,
    'pl-var-types': prog`
age = 19   # @age
price = 99.5   # @price
name = "Asha"   # @name
passed = True   # @passed
`,
    'pl-var-locked': prog`
SEATS = 72   # @make
print(SEATS)   # @read
SEATS = 80   # @change
print(SEATS)   # @end
`,
    'pl-var-names': prog`
best_score = 92   # @good
2nd_score = 85   # @digit
best score = 92   # @space
return = 90   # @kept
`,
  },
  syntax: {
    make: [
      ['age', 'the name you choose'],
      ' ',
      ['=', 'makes the name mean the value on the right'],
      ' ',
      ['19', 'the value, worked out first'],
    ],
    update: [
      ['total', 'the same name again: its value is replaced'],
      ' ',
      ['=', 'store; it does not ask "are they equal?"'],
      ' ',
      ['total + 5', 'worked out first, with the old value'],
    ],
    typed: [
      ['price', 'the name'],
      ' = ',
      ['99.5', 'the point makes it a float, a decimal number'],
    ],
    constant: [
      ['SEATS', 'capitals tell people: please do not change this'],
      ' = ',
      ['72', 'the value it keeps'],
    ],
    name: [
      ['best_score', 'says what it holds; an underscore joins the words'],
      ' = ',
      ['92', 'the value'],
    ],
  },
  bridge: {
    idea: {
      code: 'age = 19\nage = 20\nprint(age)',
      rows: {
        make: { code: 'age = 19', look: 'x = 1', note: 'The first = makes the name. There is no separate word for it.' },
        change: { code: 'age = 20', look: 'x = 2', note: 'Looks the same as making it, so a typo makes a new name.' },
        show: { code: 'print(age)', look: 'print' },
      },
    },
    declare: {
      code: 'total = total + 5\ntotal += 5',
      rows: {
        add: { code: 'total += 5', look: 'x += 5' },
        one: { none: true, instead: 'Write total += 1.' },
        empty: { none: true, instead: 'A name needs a value from the start: total = 0, or total = None for "nothing yet".' },
      },
    },
    types: {
      code: 'age = 19\nprice = 99.5\nname = "Asha"\npassed = True',
      rows: {
        whole: { code: 'int', look: 'int' },
        decimal: { code: 'float', look: 'float' },
        text: { code: 'str', look: 'str' },
        truth: { code: 'True, False', look: 'True' },
        infer: { code: 'age = 19', look: 'x = 1', note: 'The type belongs to the value. age = "old" is allowed next.' },
      },
    },
    constants: {
      code: 'SEATS = 72\nprint(SEATS)',
      rows: {
        make: { code: 'SEATS = 72', look: 'SEATS', note: 'Only the capitals say so. Nothing enforces it.' },
        change: { none: true, instead: 'No error: the value changes. The capitals are only a request.' },
      },
    },
    names: {
      code: 'best_score = 92\nMAX_SCORE = 100',
      rows: {
        var: { code: 'best_score', look: 'best_score' },
        const: { code: 'MAX_SCORE', look: 'MAX_SCORE' },
        case: { code: 'score, Score', look: 'score, Score', note: 'Two different names, in every language.' },
      },
    },
  },
  labs: {
    copy: {
      code: prog`
a = 5
b = a
a = 9
print(a, b)
`,
      out: '9 5\n',
    },
    trace: {
      code: prog`
x = 3
x = x + 4
x = x * 2
print(x)
`,
      out: '14\n',
    },
    'number-or-text': {
      code: prog`
print(1 + 1)
print("1 + 1")
`,
      out: '2\n1 + 1\n',
    },
    'one-place': {
      code: prog`
PRICE = 50
print(PRICE * 2)
print(PRICE * 5)
`,
      out: '100\n250\n',
    },
    capitals: {
      code: prog`
SCORE = 100
score = 64
print(score)
print(SCORE)
`,
      out: '64\n100\n',
    },
  },
  breaks: {
    quoted: {
      code: prog`
age = 19
print("age")
`,
      line: 2,
      kind: 'wrong',
      shows: 'age\n',
      why: 'In quotes, age is just three letters. Without quotes it means the value.',
      fix: prog`
age = 19
print(age)
`,
      out: '19\n',
    },
    lost: {
      code: prog`
a = 5
b = 9
a = b
b = a
print(a, b)
`,
      line: [3, 4],
      kind: 'wrong',
      shows: '9 9\n',
      why: 'The first line overwrites a, so its 5 is gone. The second line copies 9 back into b. Save one value first.',
      fix: prog`
a = 5
b = 9
temp = a
a = b
b = temp
print(a, b)
`,
      out: '9 5\n',
    },
    'wrong-type': {
      code: prog`
age = "19"
print(age + 1)
`,
      line: 1,
      kind: 'runtime',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 2, in <module>\n    print(age + 1)\n          ~~~~^~~\nTypeError: can only concatenate str (not "int") to str',
      match: 'TypeError',
      why: '"19" is text and 1 is a number. Python won\'t guess what + should mean. Leave the quotes off.',
      fix: prog`
age = 19
print(age + 1)
`,
      out: '20\n',
    },
    change: {
      code: prog`
SEATS = 72
SEATS = 80
print(SEATS)
`,
      line: 2,
      kind: 'wrong',
      shows: '80\n',
      why: 'Python lets it happen: capitals are a promise between people. Remove the line that breaks it.',
      fix: prog`
SEATS = 72
print(SEATS)
`,
      out: '72\n',
    },
    kept: {
      code: prog`
return = 90
print(return * 2)
`,
      line: [1, 2],
      kind: 'compile',
      shows: '  File "main.py", line 1\n    return = 90\n           ^\nSyntaxError: invalid syntax',
      match: 'invalid syntax',
      why: 'return is one of the language\'s own words, so it can\'t be a name. Write return_fare.',
      fix: prog`
return_fare = 90
print(return_fare * 2)
`,
      out: '180\n',
    },
  },
  arrange: {
    buses: {
      before: 'SEATS = 40',
      lines: [
        'buses = 3',
        'buses = buses + {{1|3|4}}',
        'print(SEATS * buses)',
      ],
      out: '160\n',
    },
    swap: {
      before: 'a = 5\nb = 9',
      lines: [
        'temp = a',
        'a = b',
        'b = {{temp|a|b}}',
        'print(a, b)',
      ],
      out: '9 5\n',
    },
  },
  makes: {
    apples: {
      starter: prog`
# This part reads apples.
apples = int(input())

print(apples)
# add 5 to apples, then print it again
`,
      idiom: '`apples += 5` says the same, shorter. Most programmers write it that way.',
    },
    rotate: {
      starter: prog`
# This part reads a, b and c.
a, b, c = map(int, input().split())

# your code here
print(a, b, c)
`,
      idiom: '`a, b, c = b, c, a` does it in one line, with no temp.',
    },
    'half-rupee': {
      starter: prog`
# This part reads price.
price = float(input())

# your code here
print(price)
`,
      idiom: 'Python sees the point and makes a `float`. Nobody has to say so.',
    },
    'bigger-bus': {
      starter: prog`
SEATS = 40
# This part reads buses.
buses = int(input())

print(SEATS)
print(SEATS * 2)
print(SEATS * buses)
`,
      idiom: 'Constants are written in capitals at the top of the file.',
    },
    room: {
      starter: prog`
# This part reads length and width.
length, width = map(int, input().split())

print(length * width)
# your code here
`,
      idiom: 'In a longer program, give the result a name too: `perimeter` says more than the sum does.',
    },
  },
  questions: {
    'pv-idea-copy': { code: 'x = 1\ny = x\nx = 5\nprint(y)' },
    'pv-idea-order': { code: 'age = age + 1' },
    'pv-dec-trace': { code: 'n = 10\nn = n - 3\nn = n * n\nprint(n)' },
    'pv-types-static': { answer: 0, miss: ['', 'In your language the type belongs to the value. The name takes any.'], explain: 'The type belongs to the value, not to the name. The name can hold a number now and text later.' },
  },
}
export default pack
