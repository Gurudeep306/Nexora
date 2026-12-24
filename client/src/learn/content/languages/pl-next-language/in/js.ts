import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Moving on, from JavaScript and to it. Outputs are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-next-groups': prog`
const [a, b] = [{=a}, {=b}]  // @start
console.log(a / b)      // @group,done
`,
    'pl-next-shared': prog`
const marks = [{=marks}] // @start
const ranked = marks      // @copy,other
ranked[0] = 0             // @change
console.log(marks[0])     // @first
`,
    'pl-next-bytes': prog`
const name = '{=name}'   // @start,letters
console.log(name.length) // @bytes,done
`,
    'pl-next-missing': prog`
const stock = new Map()  // @start
stock.set('tea', 3)      // @start
stock.set('pen', 5)      // @start
console.log(             // @look,answer,group
  stock.get('{=key}'))   // @look,answer,group
`,
  },
  syntax: {
    exact: [
      ['Math.floor(7 / 2)', 'the whole part only: 3'],
      '\n',
      ['7 / 2', 'the exact result: 3.5'],
      '\n',
      ['-1 % 24', 'keeps the minus sign: -1'],
    ],
    copy: [
      'const ranked = ',
      ['[...marks]', 'makes a new list with the same numbers'],
      '.sort(',
      ['(a, b) => a - b', 'as numbers; without it, as text'],
      ')\nconst same = ',
      ['marks', 'only a second name for the old one'],
    ],
    letters: [
      ['name.length', 'counts letters; most emoji count as two'],
      '\n',
      ['[...name].length', 'counts an emoji once'],
      '\n',
      ['a === b', 'true when all letters are equal'],
    ],
    maybe: [
      'if (',
      ['stock.has(name)', 'is the key there?'],
      ') {\n  console.log(',
      ['stock.get(name)', 'its value, or undefined'],
      ')\n}\nconst n = stock.get(name) ',
      ['??', 'if there is nothing, take the right side'],
      ' 0',
    ],
  },
  bridge: {
    numbers: {
      code: prog`
whole = Math.floor(a / b)
exact = a / b
clock = ((hour % 24) + 24) % 24
`,
      rows: {
        whole: { code: 'Math.floor(a / b)', look: 'floor' },
        exact: { code: 'a / b', look: '/', means: 'exact' },
        clock: { code: '((hour % 24) + 24) % 24', look: '%+%', means: 'up', note: 'A plain `%` keeps the minus sign.' },
      },
    },
    text: {
      code: prog`
if (a === b) {
  console.log(a.length)
}
`,
      rows: {
        equal: {
          code: 'a === b',
          look: '===',
          means: 'letters',
          note: '`==` works for two texts, but turns types into each other first.',
        },
        letters: { code: 'a.length', look: '.length', means: 'letters' },
      },
    },
    maybe: {
      code: prog`
if (stock.has(name)) {
  console.log(stock.get(name))
}
`,
      rows: {
        has: { code: 'stock.has(name)', look: 'has()' },
        get: {
          code: 'stock.get(name)',
          look: 'get()',
          means: 'undefined',
          note: '`undefined` when it is missing. No error.',
        },
      },
    },
  },
  labs: {
    minus: {
      code: prog`
console.log(-1 % 24)
`,
      out: '-1\n',
      ask: {
        answer: 1,
        miss: ['That is what Python says. Here the rest keeps the minus sign.', '', 'The sign is not dropped.'],
        why: 'The rest has the sign of the first number. Add 24 and take the rest again.',
      },
    },
    order: {
      code: prog`
const marks = [10, 9, 100, 1]
marks.sort()
console.log(marks.join(' '))
`,
      out: '1 10 100 9\n',
      ask: {
        answer: 1,
        miss: ['That is the order of numbers. Without a rule, this sorts them as text.', '', 'It was sorted, but as text.'],
        why: 'As text, 100 comes before 9, because 1 comes before 9.',
      },
    },
    equal: {
      code: prog`
const first = 'sea'
let second = 'se'
second += 'a'
console.log(first === second ? 'same' : 'different')
`,
      out: 'same\n',
    },
    absent: {
      code: prog`
const stock = new Map([['tea', 3]])
console.log(stock.get('pen'))
`,
      out: 'undefined\n',
      ask: {
        answer: 3,
        miss: ['A missing key is not made into a 0 here.', 'That is the word in Python and Rust.', 'That is the word in Java.', ''],
        why: 'No error, no warning: `undefined` travels on through the program.',
      },
    },
  },
  breaks: {  },
  arrange: {
    median: {
      lines: [
        'const marks = [72, 9, 100, 45]',
        'const ranked = {{[...marks]|marks}}',
        'ranked.sort((a, b) => a - b)',
        'const middle = (ranked[1] + ranked[2]) / 2',
        'console.log({{marks[0]|ranked[0]}}, middle)',
      ],
      out: '72 58.5\n',
    },
    ask: {
      before: prog`
const stock = new Map([['tea', 3], ['pen', 0]])
`,
      lines: [
        "for (const name of ['tea', 'pen', 'cup']) {",
        '  if ({{stock.has(name)|stock.get(name)}}) {',
        '    console.log(name, stock.get(name))',
        '  } else {',
        "    console.log(name, 'none')",
        '  }',
        '}',
      ],
      out: 'tea 3\npen 0\ncup none\n',
      free: [[5, 6]],
    },
  },
  makes: {
    share: {
      starter: prog`
import { readFileSync } from 'node:fs'

const [a, b, hour, shift] = readFileSync(0, 'utf8').trim().split(/\s+/).map(Number)
console.log('each', a, b, hour, shift)
`,
      idiom: '`Math.trunc` cuts towards 0, `Math.floor` always goes down.',
    },
    marks: {
      starter: prog`
import { readFileSync } from 'node:fs'

const marks = readFileSync(0, 'utf8').trim().split(' ').map(Number)
console.log('first', marks[0])
`,
      idiom: '`marks.toSorted((a, b) => a - b)` makes the copy and sorts it.',
    },
    words: {
      starter: prog`
import { readFileSync } from 'node:fs'

const [a, b] = readFileSync(0, 'utf8').trim().split(' ')
console.log('same', a, b)
`,
      idiom: '`[...word].length` also counts emoji as one.',
    },
    stock: {
      starter: prog`
import { readFileSync } from 'node:fs'

const stock = new Map()
for (const line of readFileSync(0, 'utf8').trim().split('\n')) {
  const [command, name, count] = line.split(' ')
  if (command === 'put') {
    stock.set(name, Number(count))
  }
}
`,
      idiom: "`stock.get(name) ?? 'none'` steps in only when there is nothing.",
    },
  },
  moves: {
    marks: {
      pieces: {
        list: {
          code: prog`
const marks = [72, 9, 100, 45]
`,
          look: 'js-list',
          note: '`const` holds the name, not the list: the numbers can still change.',
        },
        copy: {
          code: prog`
const ranked = marks
`,
          look: 'let b=a',
          means: 'shares',
          note: 'A second name for the same list: a change through one shows in the other. `[...marks]` makes a copy.',
        },
        sort: {
          code: prog`
ranked.sort()
`,
          look: 'sort()',
          means: 'text',
          note: 'Sorts as text, letter by letter: 100 comes before 45. Write `sort((a, b) => a - b)`.',
        },
        first: {
          code: prog`
console.log('first', marks[0])
`,
          look: 'console.log',
          says: 'first 100',
          note: 'The same list as `ranked`, and sorted as text.',
        },
        middle: {
          code: prog`
console.log('middle', (ranked[1] + ranked[2]) / 2)
`,
          look: 'console.log',
          says: 'middle 58.5',
          note: 'There is one kind of number, so `/` is exact.',
        },
        name: {
          code: prog`
console.log('letters', 'José'.length)
`,
          look: 'console.log',
          says: 'letters 4',
          note: 'Counts letters. Most emoji count as two.',
        },
      },
      out: 'first 100\nmiddle 58.5\nletters 4\n',
    },
  },
}
export default pack
