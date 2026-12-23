import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Modules in JavaScript (ES modules, in Node). Outputs and messages are recorded from real runs. */
const PRICES = prog`
function tax(amount) {
  return Math.floor((amount * 5) / 100)
}

export function total(price, quantity) {
  const amount = price * quantity
  return amount + tax(amount)
}
`

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-mod-split': {
      code: prog`
// main.mjs, all in one file   @start
function tax(amount) {
  return Math.floor(amount / 20)
}
function total(price, n) {
  const amount = price * n
  return amount + tax(amount)
}
function show(amount) {
  console.log('to pay:', amount)
}

const amount = total({=price}, 3)
show(amount)
@@ total
// main.mjs
import { total }                   // @join
  from './prices.mjs'              // @join
import { show }
  from './report.mjs'
const amount = total({=price}, 3)  // @call
show(amount)                       // @print

// prices.mjs
export function total(price, n) {  // @total
  const amount = price * n
  return amount + tax(amount)      // @add
}
function tax(amount) {             // @tax
  return Math.floor(amount / 20)   // @later
}

// report.mjs
export function show(amount) {     // @show
  console.log('to pay:', amount)
}
`,
      words: { main: 'main.mjs', prices: 'prices.mjs', report: 'report.mjs', start: 'main' },
    },
    'pl-mod-door': {
      code: prog`
// prices.mjs                          @start
function tax(amount) {              // @inner
  return Math.floor(amount / 20)
}
export function total(amount) {
  return amount + tax(amount)
}

// main.mjs
import { total }                    // @open
  from './prices.mjs'               // @open
console.log(total({=price}))        // @back
import { tax } from './prices.mjs'  // @closed
@@ free
// prices.mjs
function vat(amount) {  // @free
  return Math.floor(amount / 20)
}
export function total(amount) {
  return amount + vat(amount)
}

// main.mjs
import { total }
  from './prices.mjs'
console.log(total({=price}))
`,
      words: { main: 'main.mjs', prices: 'prices.mjs', start: 'main', tax: 'tax', newTax: 'vat' },
    },
    'pl-mod-build': {
      code: prog`
// main.mjs
import { show }                     // @start
  from './report.mjs'               // @start
import { total }                    // @again
  from './prices.mjs'               // @again
show(total(40, 3))                  // @go

// report.mjs
import { total }                    // @report
  from './prices.mjs'               // @report
export function show(amount) { … }  // @keep2

// prices.mjs
console.log('prices ready')         // @prices
export function total(p, n) { … }   // @keep
`,
      words: { main: 'main.mjs', prices: 'prices.mjs', report: 'report.mjs' },
    },
    'pl-mod-circle': {
      code: prog`
// main.mjs
import { pay } from './cart.mjs'    // @start

// cart.mjs
import { offer }                    // @there
  from './offers.mjs'               // @there
export const price = 200            // @look
export const pay =
  () => price - offer

// offers.mjs
import { price } from './cart.mjs'  // @back,stuck
export const offer = price / 10
@@ move
// main.mjs
import { pay } from './cart.mjs'

// cart.mjs
import { offer }
  from './offers.mjs'
import { price } from './prices.mjs'
export const pay =
  () => price - offer

// offers.mjs
import { price } from './prices.mjs'
export const offer = price / 10

// prices.mjs
export const price = 200            // @move,done
`,
      words: { main: 'main.mjs', cart: 'cart.mjs', offers: 'offers.mjs', prices: 'prices.mjs', stuck: 'offers.mjs reads price before cart.mjs has run: ReferenceError.' },
    },
  },
  syntax: {
    import: [
      ['import', 'load another file and take names from it'],
      ' { ',
      ['total', 'the name you want, in braces'],
      ' } ',
      ['from', 'and here is where it lives'],
      ' ',
      ["'./prices.mjs'", 'the path to the file; ./ means "next to me"'],
      '\n\n',
      ['total(40, 3)', 'used as if it were written in this file'],
    ],
    public: [
      ['export', 'other files may import this name'],
      ' function total(amount) {\n  return amount + tax(amount)\n}\n\n',
      ['function tax(amount) {', 'no export: only this file can see it'],
      '\n  return Math.floor(amount * 5 / 100)\n}',
    ],
    tie: [
      '{\n  "name": "shop",\n  ',
      ['"type": "module"', 'in package.json: .js files here use import and export'],
      ',\n  ',
      ['"main": "main.js"', 'the file to start with'],
      '\n}',
    ],
    folder: [
      'import { total } from ',
      ["'./", 'start in the folder of this file'],
      ['shop/', 'go into the folder shop'],
      ["prices.mjs'", 'the file; its ending is needed'],
    ],
  },
  bridge: {
    import: {
      code: "import { total } from './prices.mjs'\nimport fs from 'node:fs'\n\nconsole.log(total(40, 3))",
      rows: {
        one: { code: "import { total } from './prices.mjs'", look: 'import {}' },
        ready: { code: "import fs from 'node:fs'", look: "import from ''" },
        call: { code: 'total(40, 3)', look: 'total()' },
        unused: { code: 'nothing is said', look: 'quiet' },
      },
    },
    public: {
      code: 'export function total(amount) {\n  return amount + tax(amount)\n}\n\nfunction tax(amount) {\n  return Math.floor(amount * 5 / 100)\n}',
      rows: {
        open: { code: 'export function total(…)', look: 'export' },
        closed: { code: 'function tax(…)', look: 'function' },
        nothing: { code: 'closed', look: 'closed' },
        breach: { code: 'refused', look: 'refused', note: 'Before any line of your program runs.' },
      },
    },
    build: {
      code: 'node main.mjs',
      rows: {
        run: { code: 'node main.mjs', look: 'node' },
        unit: { code: 'nothing to build', look: 'none', note: 'Web projects often add a bundler, such as Vite.' },
        late: { code: 'when that line runs', look: 'run', note: 'A missing import is found earlier, when the files are loaded.' },
      },
    },
    outside: {
      code: '{\n  "name": "shop",\n  "dependencies": { "express": "^5.0.0" }\n}',
      rows: {
        list: { code: 'package.json', look: 'package.json' },
        get: { code: 'npm install express', look: 'npm' },
        shelf: { code: 'npm', look: 'npmjs' },
        tests: { code: 'test/', look: 'test/', note: 'Or beside the file: `prices.test.js`.' },
      },
    },
  },
  labs: {
    ready: {
      code: prog`
const { hypot } = Math      // take one name out of a ready-made set

const far = hypot(3, 4)
console.log('distance', far)
`,
      out: 'distance 5\n',
    },
    ids: {
      code: prog`
// ---- the module: one counter, one function ----
let last = 0
function nextId() {
  last += 1
  return last
}

// ---- main ----
console.log('order', nextId())
console.log('user', nextId())
console.log('order', nextId())
`,
      out: 'order 1\nuser 2\norder 3\n',
    },
    before: {
      code: prog`
function main() {
  console.log('main starts')
}

console.log('ready')

main()
`,
      out: 'ready\nmain starts\n',
      ask: { why: 'JavaScript runs the file from the top. main is only made there; it runs when the last line calls it.' },
    },
    users: {
      code: prog`
const uses = [
  ['main', 'cart'],
  ['cart', 'offers'],
  ['cart', 'prices'],
  ['offers', 'prices'],
]
const changed = 'prices'
for (const [user, used] of uses) {
  if (used === changed) console.log(user)
}
`,
      out: 'cart\noffers\n',
    },
  },
  breaks: {
    missing: {
      code: prog`
const name = basename('/home/asha/notes.txt')
console.log(name)
`,
      line: 1,
      kind: 'runtime',
      shows: "main.js:1\nconst name = basename('/home/asha/notes.txt')\n             ^\n\nReferenceError: basename is not defined\n",
      match: 'ReferenceError: basename is not defined',
      why: 'basename exists in Node, but not in this file. JavaScript looks only at names made or imported here.',
      fix: prog`
const { basename } = require('node:path')   // import, in an older file

const name = basename('/home/asha/notes.txt')
console.log(name)
`,
      out: 'notes.txt\n',
    },
  },
  projects: {
    shop: {
      files: [
        {
          name: 'main.mjs',
          code: prog`
import { total } from './prices.mjs'

console.log('to pay:', total(40, 3))
`,
        },
        { name: 'prices.mjs', code: PRICES },
      ],
      run: [{ cmd: 'node main.mjs', out: 'to pay: 126\n' }],
    },
    closed: {
      files: [
        {
          name: 'main.mjs',
          code: prog`
import { tax } from './prices.mjs'

console.log(tax(200))
`,
        },
        { name: 'prices.mjs', code: PRICES },
      ],
      run: [{ cmd: 'node main.mjs', fails: true, out: "…\nimport { tax } from './prices.mjs'\n         ^^^\nSyntaxError: The requested module './prices.mjs' does not provide an export named 'tax'\n…\n" }],
    },
    twice: {
      files: [
        {
          name: 'main.mjs',
          code: prog`
import { show } from './report.mjs'
import { total } from './prices.mjs'

console.log('one:', total(40, 1))
show(40, 3)
`,
        },
        {
          name: 'report.mjs',
          code: prog`
import { total } from './prices.mjs'

export function show(price, quantity) {
  console.log('all:', total(price, quantity))
}
`,
        },
        { name: 'prices.mjs', code: `console.log('prices ready')\n\n${PRICES}` },
      ],
      run: [{ cmd: 'node main.mjs', out: 'prices ready\none: 42\nall: 126\n' }],
    },
    circle: {
      files: [
        { name: 'main.mjs', code: "import { pay } from './cart.mjs'\n\nconsole.log(pay())\n" },
        {
          name: 'cart.mjs',
          code: prog`
import { offer } from './offers.mjs'

export const price = 200

export function pay() {
  return price - offer
}
`,
        },
        {
          name: 'offers.mjs',
          code: prog`
import { price } from './cart.mjs'

export const offer = price / 10
`,
        },
      ],
      run: [{ cmd: 'node main.mjs', fails: true, out: "…\nexport const offer = price / 10\n                     ^\n\nReferenceError: Cannot access 'price' before initialization\n…\n" }],
    },
    folders: {
      files: [
        { name: 'main.mjs', code: "import { show } from './shop/report.mjs'\n\nshow(40, 3)\n" },
        { name: 'shop/prices.mjs', code: PRICES },
        {
          name: 'shop/report.mjs',
          code: prog`
import { total } from './prices.mjs'

export function show(price, quantity) {
  console.log('to pay:', total(price, quantity))
}
`,
        },
      ],
      run: [{ cmd: 'node main.mjs', out: 'to pay: 126\n' }],
    },
  },
  arrange: {
    first: {
      before: "const files = ['cart', 'main', 'prices']\nconst used = ['cart', 'prices', 'prices']",
      lines: ['for (const f of files) {', '  let found = {{false|true}}', '  for (const u of used) {', '    if (u === f) found = true', '  }', '  if ({{!found|found}}) console.log(f)'],
      after: '}',
      out: 'main\n',
    },
    rebuild: {
      before: 'const times = [5, 9, 8, 7]\nconst built = [6, 8, 4, 7]',
      lines: ['let count = {{0|1}}', 'for (let i = 0; i < times.length; i++) {', '  if (times[i] {{>|>=|<}} built[i]) {', '    count++', '  }'],
      after: '}\nconsole.log(count)',
      out: '2\n',
    },
  },
  makes: {
    once: { starter: "const names = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/)\n\n// your code here\n", idiom: '`Set` keeps names in the order they came, and `has` stays quick however many there are.' },
    pairs: { starter: "const words = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/)\nconst pairs = []\nfor (let i = 0; i < words.length; i += 2) pairs.push([words[i], words[i + 1]])\n\n// your code here\n", idiom: '`some` stops at the first match, so it does no more work than it has to.' },
    bulk: { starter: "const input = require('fs').readFileSync(0, 'utf8')\n\n// ---- prices ----\nfunction total(price, quantity) {\n  return 0    // your code here\n}\n\n// ---- main ----\nconst [price, quantity] = input.trim().split(/\\s+/).map(Number)\nconsole.log(total(price, quantity))\n", idiom: 'Each part would be its own file, with `export function total` in it.' },
    wallet: { starter: "const input = require('fs').readFileSync(0, 'utf8')\n\n// ---- the module ----\nlet balance = 100\nfunction take(amount) {\n  return balance    // your code here\n}\n\n// ---- main ----\nfor (const word of input.trim().split(/\\s+/)) {\n  console.log(take(Number(word)))\n}\n", idiom: '`balance` without `export` can\'t be reached from another file. Only `take` would be exported.' },
  },
  questions: {
    'md-names-default': { answer: 2, miss: ['That needs the word `export`.', 'The folder makes no difference in JavaScript.', ''], explain: 'A module shows only what it exports. Without `export`, no other file can name it.' },
    'md-build-late': { answer: 1, miss: ['JavaScript does not check names before it runs.', '', 'main starts well. The wrong line is not reached yet.', 'On a Sunday the line runs, and the name is looked up.'], explain: 'A name is looked up when its line runs, not before. That is why a line that rarely runs needs a test.' },
    'md-build-once': { explain: 'The first import runs the file. After that the module is kept, and every later import gets the kept one.' },
    'md-build-link': { code: 'Error [ERR_MODULE_NOT_FOUND]: Cannot find module \'/shop/prices.mjs\' imported from /shop/main.mjs', explain: 'Node looked for exactly that path. In an import, the ending `.mjs` and the `./` are part of the name.' },
    'md-lay-list': { options: ['package.json', 'main.js', 'README.md', '.gitignore'], explain: 'package.json names the project and its packages under "dependencies".' },
  },
}
export default pack
