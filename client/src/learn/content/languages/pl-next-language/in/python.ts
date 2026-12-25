import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Moving on, from Python and to it. Outputs are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-next-groups': prog`
a, b = {=a}, {=b}       # @start
print(a / b)       # @group,done
`,
    'pl-next-shared': prog`
marks = [{=marks}]     # @start
ranked = marks          # @copy,other
ranked[0] = 0           # @change
print(marks[0])         # @first
`,
    'pl-next-bytes': prog`
name = "{=name}"    # @start,letters
print(len(name))    # @bytes,done
`,
    'pl-next-missing': prog`
stock = {"tea": 3, "pen": 5}  # @start
print(stock["{=key}"])        # @look,answer,group
`,
  },
  syntax: {
    exact: [
      ['7 // 2', 'the whole part only: 3'],
      '\n',
      ['7 / 2', 'the exact result: 3.5'],
      '\n',
      ['-1 % 24', 'never below 0 for a positive 24: 23'],
    ],
    copy: [
      'ranked = ',
      ['sorted(marks)', 'makes a new, sorted list'],
      '\nsame = ',
      ['marks', 'only a second name for the old one'],
      '\nother = ',
      ['marks[:]', 'a copy in the old order'],
    ],
    letters: [
      ['len(name)', 'counts letters'],
      '\n',
      ['name.encode()', 'the bytes of the text'],
      '\n',
      ['a == b', 'true when all letters are equal'],
    ],
    maybe: [
      'if ',
      ['name in stock', 'is the key there?'],
      ':\n    print(',
      ['stock[name]', 'its value; stops the program if it is missing'],
      ')\nn = ',
      ['stock.get(name)', 'its value, or None'],
    ],
  },
  bridge: {
    numbers: {
      code: prog`
whole = a // b
exact = a / b
clock = hour % 24
`,
      rows: {
        whole: { code: 'a // b', look: '//', note: 'Rounds down: `-7 // 2` is -4.' },
        exact: { code: 'a / b', look: '/', means: 'exact' },
        clock: { code: 'hour % 24', look: '%', means: 'up', note: 'Never below 0 here.' },
      },
    },
    text: {
      code: prog`
if a == b:
    print(len(a))
`,
      rows: {
        equal: { code: 'a == b', look: '==', means: 'letters' },
        letters: { code: 'len(a)', look: 'len()', means: 'letters' },
      },
    },
    maybe: {
      code: prog`
if name in stock:
    print(stock[name])
`,
      rows: {
        has: { code: 'name in stock', look: 'in' },
        get: { code: 'stock[name]', look: '[]', means: 'stops', note: 'Stops with a `KeyError` when it is missing.' },
      },
    },
  },
  labs: {
    minus: {
      code: prog`
print(-1 % 24)
`,
      out: '23\n',
    },
    order: {
      code: prog`
marks = [10, 9, 100, 1]
marks.sort()
print(*marks)
`,
      out: '1 9 10 100\n',
    },
    equal: {
      code: prog`
first = "sea"
second = "se"
second += "a"
print("same" if first == second else "different")
`,
      out: 'same\n',
    },
    absent: {
      code: prog`
stock = {"tea": 3}
print(stock.get("pen"))
`,
      out: 'None\n',
      ask: {
        answer: 1,
        miss: ['A missing key is not made into a 0 here.', '', '`null` is a word of Java and JavaScript.', 'That is a word of JavaScript.'],
        why: 'There is a word for “nothing”, and it is not a number.',
      },
    },
  },
  breaks: {  },
  arrange: {
    median: {
      lines: [
        'marks = [72, 9, 100, 45]',
        'ranked = {{sorted(marks)|marks}}',
        'middle = (ranked[1] + ranked[2]) {{/|//}} 2',
        'print({{marks[0]|ranked[0]}}, middle)',
      ],
      out: '72 58.5\n',
    },
    ask: {
      before: prog`
stock = {"tea": 3, "pen": 0}
`,
      lines: [
        'for name in ["tea", "pen", "cup"]:',
        '    if {{name in stock|stock.get(name)}}:',
        '        print(name, stock[name])',
        '    else:',
        '        print(name, "none")',
      ],
      out: 'tea 3\npen 0\ncup none\n',
    },
  },
  makes: {
    share: {
      starter: prog`
a, b = map(int, input().split())
hour, shift = map(int, input().split())
print("each", a)
`,
      idiom: '`divmod(a, b)` gives the whole part and the rest at once.',
    },
    marks: {
      starter: prog`
marks = list(map(int, input().split()))
print("first", marks[0])
`,
      idiom: '`statistics.median(marks)` is ready-made.',
    },
    words: {
      starter: prog`
a, b = input().split()
print("same", a, b)
`,
      idiom: '`len` counts code points. A few emoji are made of several.',
    },
    stock: {
      starter: prog`
import sys

stock = {}
for line in sys.stdin:
    words = line.split()
    if words[0] == "put":
        stock[words[1]] = int(words[2])
`,
      idiom: '`stock.get(name, "none")` gives your own answer for a missing key.',
    },
  },
  moves: {
    marks: {
      pieces: {
        list: {
          code: prog`
marks = [72, 9, 100, 45]
`,
          look: 'py-list',
          note: 'The program starts at its first line. No frame around it.',
        },
        copy: {
          code: prog`
ranked = marks
`,
          look: 'b=a',
          means: 'shares',
          note: 'A second name for the same list: a change through one shows in the other. `marks[:]` makes a copy.',
        },
        sort: {
          code: prog`
ranked.sort()
`,
          look: 'sort()',
          note: '`sorted(marks)` leaves the old list alone.',
        },
        first: {
          code: prog`
print("first", marks[0])
`,
          look: 'print',
          says: 'first 9',
          note: 'The list was sorted through its other name.',
        },
        middle: {
          code: prog`
print("middle", (ranked[1] + ranked[2]) / 2)
`,
          look: 'print',
          says: 'middle 58.5',
          note: '`/` is always exact. `//` cuts.',
        },
        name: {
          code: prog`
print("letters", len("José"))
`,
          look: 'print',
          says: 'letters 4',
          note: 'A text is a row of letters, not of bytes.',
        },
      },
      out: 'first 9\nmiddle 58.5\nletters 4\n',
    },
  },
}
export default pack
