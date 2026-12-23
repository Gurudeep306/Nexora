import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'
import done from '../solutions/js'

/* The three projects in JavaScript. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-proj-ledger': prog`
const expenses = []       // @start
const input = [{=amounts}]
for (const n of input) {
  if (n === 0) {
    expenses.pop()        // @undo
  } else if (n < 1) {
    console.log('refused') // @refuse
  } else {
    expenses.push(n)      // @keep
  }
}
console.log(sum(expenses)) // @total
`,
    'pl-proj-report': prog`
const sums = new Map()        // @start
for (const [name, n] of list) {
  const old = sums.get(name) ?? 0 // @add
  sums.set(name, old + n)     // @add
}

const ranked = [...sums]      // @sort
ranked.sort(                  // @sort
  (a, b) => b[1] - a[1])      // @sort
for (const [name, n] of ranked) {
  console.log(name, n)        // @print
}
`,
    'pl-proj-clean': prog`
const clean = (word) =>
  word.toLowerCase()
    .replace(/[^a-z]/g, '')

const different = new Set()
const pieces = text.split(' ') // @split
for (const piece of pieces) {
  const word = clean(piece)
  if (word === '') continue   // @empty
  different.add(word)         // @new,old
}
console.log(different.size)   // @print
`,
    'pl-proj-index': prog`
const counts = new Map()        // @start
const linesOf = new Map()       // @start
lines.forEach((line, i) => {
  for (const w of line) {
    const n = counts.get(w) ?? 0
    counts.set(w, n + 1)        // @count
    if (!linesOf.has(w))
      linesOf.set(w, new Set())
    linesOf.get(w).add(i + 1)   // @line
  }
})
const top = mostUsed(counts)    // @done
show(top[0], linesOf)           // @print
`,
    'pl-proj-walk': prog`
let [r, c] = find(grid, '@')  // @start
for (const m of '{=moves}') {
  const [down, right] = STEPS[m]
  if (!canEnter(              // @stay
      r + down, c + right))
    continue                  // @stay
  r += down                   // @go,coin
  c += right                  // @go,coin
  if (grid[r][c] === 'o') {
    coins++                   // @coin
    grid[r][c] = '.'          // @coin
  }
}
console.log('at', r + 1, c + 1) // @print
`,
    'pl-proj-lamp': prog`
const oil = {=oil}          // @start
for (const move of moves) {
  if (!canEnter(move))
    continue              // @shut
  steps++                 // @go
  if (here === 'k')
    hasKey = true         // @key
  if (here === 'D')
    grid[r][c] = '.'      // @open
  if (here === 'X') {
    end = 'out'           // @out
    break
  }
  if (steps === oil) {
    end = 'dark'          // @dark
    break
  }
}
`,
  },
  syntax: {
    commands: [
      'const text = ',
      ["readFileSync(0, 'utf8')", 'the whole input as one text'],
      '\nfor (const line of text.',
      ['trim()', 'drops the empty end'],
      '.split(\'\\n\')) {\n  const ',
      ['[command, name, amount]', 'names for the words of the line'],
      '\n    = line.split(\' \')\n}',
    ],
    add: [
      'sums.set(category, (',
      ['sums.get(category)', 'the sum so far, or undefined'],
      ' ',
      ['?? 0', '0 if there was none'],
      ') + ',
      ['amount', 'what is added now'],
      ')',
    ],
    clean: [
      'word.',
      ['toLowerCase()', 'the word in small letters'],
      '.replace(',
      ['/[^a-z]/', 'anything that is not a to z'],
      ['g', 'all of them, not only the first'],
      ", '')",
    ],
    step: [
      'const ',
      ['STEPS', 'one table instead of four ifs'],
      ' = {\n  n: ',
      ['[-1, 0]', 'one row up, same column'],
      ', e: [0, 1],\n  s: [1, 0], w: [0, -1],\n}\nconst ',
      ['[down, right]', 'two names for the two numbers'],
      ' = STEPS[move]',
    ],
  },
  bridge: {
    commands: {
      code: prog`
for (const line of text.trim().split('\n')) {
  const command = line.split(' ')
  if (command[0] === 'undo') expenses.pop()
}
`,
      rows: {
        until: {
          code: 'for (const line of text.trim().split(\'\\n\'))',
          look: 'js-lines',
          note: 'The whole input is read first, then cut into lines.',
        },
        last: {
          code: 'expenses.pop()',
          look: 'pop()',
          means: 'quiet',
          note: 'An empty list is fine: it hands back undefined.',
        },
      },
    },
    sums: {
      code: prog`
sums.set(name, (sums.get(name) ?? 0) + n)
ranked.sort((a, b) => b[1] - a[1])
`,
      rows: {
        add: { code: 'sums.set(name, (sums.get(name) ?? 0) + n)', look: 'js-set' },
        rank: { code: 'ranked.sort((a, b) => b[1] - a[1])', look: 'js-sort', note: 'Below 0 means: a comes first.' },
      },
    },
    clean: {
      code: prog`
letter = c >= 'a' && c <= 'z'
words = line.split(/\s+/)
`,
      rows: {
        letters: { code: "c >= 'a' && c <= 'z'", look: 'two-tests' },
        split: {
          code: 'line.split(/\\s+/)',
          look: 'js-split',
          note: '`split(" ")` cuts at every single space, and leaves empty pieces.',
        },
      },
    },
    index: {
      code: prog`
if (!ignored.has(word)) {
  console.log(length, '#'.repeat(n))
}
`,
      rows: {
        has: { code: 'ignored.has(word)', look: 'has()', note: 'For a list it is `includes`.' },
        row: { code: "'#'.repeat(n)", look: 'repeat()' },
      },
    },
    map: {
      code: prog`
place = grid[r][c]
row = row.slice(0, c) + '.' + row.slice(c + 1)
`,
      rows: {
        cell: { code: 'grid[r][c]', look: '[][]' },
        change: {
          code: "row = row.slice(0, c) + '.' + row.slice(c + 1)",
          look: 'js-slice',
          note: '`row[c] = "."` is ignored or refused: a text can’t be changed.',
        },
      },
    },
    end: {
      code: prog`
let hasKey = false
console.log(${BT}${'$'}{end}, steps ${'$'}{steps}${BT})
`,
      rows: {
        yes: { code: 'let hasKey = false', look: 'false' },
        say: { code: '`${end}, steps ${steps}`', look: 'template' },
      },
    },
  },
  labs: {
    replay: {
      code: prog`
const expenses = [120, 40]
expenses.pop()
expenses.push(5)
console.log('total', expenses.reduce((sum, n) => sum + n, 0))
`,
      out: 'total 125\n',
    },
    equal: {
      code: prog`
const sums = [['tea', 50], ['bus', 90], ['pen', 50]]
sums.sort((a, b) => b[1] - a[1])
console.log(sums.map(([name]) => name).join(' '))
`,
      out: 'bus tea pen\n',
    },
    pieces: {
      code: prog`
const text = 'a  b'
console.log(text.split(' ').length)
`,
      out: '3\n',
    },
    two: {
      code: prog`
const words = [['sea', 2], ['the', 3], ['big', 2]]
words.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
console.log(words[0][0], words[1][0])
`,
      out: 'the big\n',
    },
    bump: {
      code: prog`
const row = '@..#.'
let c = 0
for (let i = 0; i < 5; i++) {
  if (c + 1 < row.length && row[c + 1] !== '#') c++
}
console.log(c + 1)
`,
      out: '3\n',
    },
    drop: {
      code: prog`
const oil = 2
const exitAt = 2
for (let step = 1; step <= 5; step++) {
  if (step === exitAt) {
    console.log('out')
    break
  }
  if (step === oil) {
    console.log('dark')
    break
  }
}
`,
      out: 'out\n',
    },
  },
  breaks: {
    left: {
      code: prog`
const limits = new Map([['food', 200]])
const sums = new Map([['food', 120], ['bus', 40]])
for (const [category, sum] of sums) {
  const left = limits.get(category) - sum
  console.log(category, 'has', left, 'left')
}
`,
      kind: 'wrong',
      line: 4,
      shows: 'food has 80 left\nbus has NaN left\n',
      why: 'There is no limit for bus, so `get` hands back `undefined`, and a sum with `undefined` is `NaN`. Ask with `has` first.',
      fix: prog`
const limits = new Map([['food', 200]])
const sums = new Map([['food', 120], ['bus', 40]])
for (const [category, sum] of sums) {
  if (!limits.has(category)) continue
  const left = limits.get(category) - sum
  console.log(category, 'has', left, 'left')
}
`,
      out: 'food has 80 left\n',
    },
    edge: {
      code: prog`
const row = '@.'
let c = 0
for (let i = 0; i < 3; i++) {
  if (row[c + 1] !== '#') c++
}
console.log('at', c + 1)
`,
      kind: 'wrong',
      line: 4,
      shows: 'at 4\n',
      why: 'Behind the end, `row[c + 1]` is `undefined`. That is not a wall, so you walk off the map. Ask whether it is on the map first.',
      fix: prog`
const row = '@.'
let c = 0
for (let i = 0; i < 3; i++) {
  if (c + 1 < row.length && row[c + 1] !== '#') c++
}
console.log('at', c + 1)
`,
      out: 'at 2\n',
    },
  },
  arrange: {
    kinds: {
      lines: [
        'const kept = []',
        'for (const n of [5, 4, 0, 7, -3]) {',
        '  if (n === 0) {',
        '    kept.{{pop|shift}}()',
        '  } else if (n {{<|>}} 0) {',
        "    console.log('refused', n)",
        '  } else {',
        '    kept.push(n)',
        '  }',
        '}',
        'console.log({{kept.reduce((a, b) => a + b, 0)|kept.length}})',
      ],
      out: 'refused -3\n12\n',
      free: [[8, 9]],
    },
    best: {
      before: prog`
const words = ['sea', 'big', 'bag', 'the']
const counts = [2, 3, 3, 1]
`,
      lines: [
        'let best = 0',
        'for (let i = 0; i < words.length; i++) {',
        '  const more = counts[i] - counts[best]',
        '  if (more {{>|<}} 0 || (more === 0 && words[i] {{<|>}} words[best])) {',
        '    best = i',
        '  }',
        '}',
        'console.log({{words[best]|best}})',
      ],
      out: 'bag\n',
      free: [[5, 6]],
    },
  },
  makes: {
    total: {
      starter: prog`
import { readFileSync } from 'node:fs'

for (const line of readFileSync(0, 'utf8').trim().split('\n')) {
  const words = line.split(' ')
  // words is a list such as ['add', 'food', '120']
}
console.log('total', 0)
`,
      idiom: '`reduce` with a start of 0 also works for an empty list.',
    },
    refuse: { starter: done.total, idiom: '`continue` early, so the good case is not indented.' },
    undo: { starter: done.refuse, idiom: '`pop` on an empty list does nothing, so no question is needed.' },
    groups: { starter: done.undo, idiom: 'A `Map` remembers the order in which its keys came.' },
    order: { starter: done.groups, idiom: '`sort` keeps equal items in order, and changes the list itself.' },
    limits: { starter: done.order, idiom: '`??` steps in only when there is nothing, not when the value is 0.' },
    count: {
      starter: prog`
import { readFileSync } from 'node:fs'

const lines = readFileSync(0, 'utf8').replace(/\n$/, '').split('\n')

console.log('lines', lines.length)
`,
      idiom: '`split(/\\s+/)` cuts at any run of spaces. Mind the empty pieces at the ends.',
    },
    clean: { starter: done.count, idiom: '`/[^\\p{L}]/gu` drops all but letters, in every language.' },
    top: { starter: done.clean, idiom: '`a.localeCompare(b)` compares words the way a dictionary does.' },
    ignore: { starter: done.top, idiom: '`new Set(words).has(word)` stays fast for a long list.' },
    where: { starter: done.ignore, idiom: 'A `Set` adds each number once, and keeps the order.' },
    lengths: {
      starter: done.where,
      idiom: 'Give `sort` a function for numbers. Without one it compares them as texts.',
    },
    place: {
      starter: prog`
import { readFileSync } from 'node:fs'

const words = readFileSync(0, 'utf8').trim().split(/\s+/)
const rows = Number(words[0])
const grid = words.slice(1, rows + 1)
console.log('at', rows, grid[0].length)
`,
      idiom: '`findIndex` finds the row, `indexOf` the place in it.',
    },
    walk: { starter: done.place, idiom: 'An object of pairs replaces four `if`s.' },
    coins: { starter: done.walk, idiom: '`[...row]` turns a text into a list you can change.' },
    door: { starter: done.coins, idiom: 'Functions that answer yes or no often begin with `is`, `has` or `can`.' },
    lamp: { starter: done.door, idiom: '`break` leaves the nearest loop, and only that one.' },
    draw: { starter: done.lamp, idiom: '`row.join("")` turns a list of characters back into text.' },
  },
  reviews: {
    tracker: {
      names: {
        before: prog`
const total = (x) => x.reduce((a, b) => a + b[1], 0)
`,
        after: prog`
const total = (expenses) => expenses.reduce((sum, [, amount]) => sum + amount, 0)
`,
      },
      once: {
        before: prog`
    if (over > 0) {
      console.log(${BT}${'$'}{category} ${'$'}{sum} over by ${'$'}{over}${BT})
    } else {
      console.log(${BT}${'$'}{category} ${'$'}{sum}${BT})
    }
`,
        after: prog`
    let line = ${BT}${'$'}{category} ${'$'}{sum}${BT}
    if (over > 0) line += ${BT} over by ${'$'}{over}${BT}
    console.log(line)
`,
      },
    },
    counter: {
      number: {
        before: prog`
  return names.slice(0, 3)
`,
        after: prog`
  return names.slice(0, TOP)
`,
      },
      job: {
        before: prog`
  for (const piece of line.split(/\s+/)) {
    const word = piece.toLowerCase().replace(/[^a-z]/g, '')
    if (word === '') continue
`,
        after: prog`
  for (const word of wordsOf(line)) {
`,
      },
    },
    game: {
      table: {
        before: prog`
  let down = 0
  let right = 0
  if (move === 'n') down = -1
  else if (move === 'e') right = 1
  else if (move === 's') down = 1
  else right = -1
`,
        after: prog`
  const [down, right] = STEPS[move]
`,
      },
      question: {
        before: prog`
  if (r + down < 0 || r + down === grid.length || c + right < 0 || c + right === grid[0].length || grid[r + down][c + right] === '#' || (grid[r + down][c + right] === 'D' && !hasKey)) continue
`,
        after: prog`
  if (!canEnter(grid, r + down, c + right, hasKey)) continue
`,
      },
    },
  },
}
export default pack
