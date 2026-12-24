import type { Page } from '@/learn/types'

/* Modules in depth, after the path stop on modules. The JavaScript is in in/js.ts. */

const live: Page = {
  id: 'names',
  title: 'Names with a view',
  summary: 'An import is not a copy. And there are two ways to hand something out.',
  blocks: [
    { t: 'viz', algo: 'pl-js-mod-live', caption: 'Any numbers: n and the copy part ways.' },
    { t: 'syntax', id: 'forms', title: 'All the forms' },
    { t: 'project', id: 'default', title: 'One main thing, and extras', say: 'Which name could main choose freely?' },
    {
      t: 'lab',
      id: 'taken-out',
      title: 'Compare: taken out of an object',
      ask: {
        q: 'What is printed?',
        options: ['1 1', '0 1', '0 0'],
        miss: ['The braces here copy the value. This is no import.', '', 'add did change the n in the object.'],
        answer: 1,
        why: 'It looks like an import, but here n is a new variable with the old value.',
      },
    },
    { t: 'breakit', id: 'exact', title: 'Just the name of the file', say: 'It should print tea.txt.' },
    {
      t: 'make',
      id: 'read-imports',
      title: 'What is it called here?',
      task: 'Each line is an import. For every name it brings, print the name **here**, `=`, and the name in the other file. The name before the braces stands for `default`.',
      tests: [
        { input: 'import { tea, milk as m } from "./a.mjs"\nimport Shop from "./b.mjs"\n', output: 'tea = tea\nm = milk\nShop = default\n' },
        { input: 'import App, { run as go } from "./c.mjs"\n', output: 'App = default\ngo = run\n' },
      ],
      hints: ['Take the part between `import ` and ` from`.', 'A pattern finds the braces: `/\\{(.*)\\}/`. What stands before them is the default name.', 'Split the inside at commas, and each piece at ` as `.'],
      slips: [
        { id: 'turned', out: ['tea = tea\nmilk = m\nShop = default\n', 'App = default\nrun = go\n'], say: 'In "milk as m", the name after as is the one you use here.' },
        { id: 'default', out: ['tea = tea\nm = milk\nShop = Shop\n', 'App = App\ngo = run\n'], say: 'Without braces it is the default export. Its name in the other file is default.' },
      ],
    },
    { t: 'check', ids: ['jsmo-na-braces', 'jsmo-na-live', 'jsmo-na-write'] },
    {
      t: 'deeper',
      title: 'Default or named?',
      blocks: [
        {
          t: 'md',
          md: `A file can have **one** default export and any number of named ones. With default, everybody who imports picks a name, so one thing soon has five names in one project. Named exports must be spelled right, and your editor can find and rename them. Many teams use only named ones.

\`import * as prices from "./prices.mjs"\` gives you an object with everything in it: \`prices.total(40, 3)\`.

\`export { total } from "./prices.mjs"\` passes something on. A file \`index.mjs\` with such lines is the front door of a folder.

Names are checked **before** anything runs. A name that does not exist is a SyntaxError, not \`undefined\` somewhere later.

Read more: [import](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import) and [export](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/10_modules.html), chapter 10. Flanagan, *JavaScript: The Definitive Guide*, chapter 10.`,
        },
      ],
    },
  ],
}

const walk: Page = {
  id: 'finding',
  title: 'How files find each other',
  summary: 'With ./ it is a path. With node: it is built in. Anything else is a package.',
  blocks: [
    { t: 'viz', algo: 'pl-js-mod-walk', caption: 'Now install it nowhere.' },
    { t: 'syntax', id: 'kinds', title: 'What stands after from' },
    { t: 'project', id: 'package', title: 'A package from the inside', say: 'Which file does main get? Read package.json.' },
    {
      t: 'lab',
      id: 'join',
      title: 'One folder up',
      ask: {
        q: 'What is printed?',
        options: ['/shop/src/data/a.json', '/data/a.json', '/shop/data/a.json'],
        miss: ['The two dots take src away.', 'Two dots go up one folder, not two.', ''],
        answer: 2,
        why: 'A path in an import works the same way. It starts in the folder of the file it stands in.',
      },
    },
    { t: 'breakit', id: 'own-folder', title: 'Where is path?', say: 'It should print a.txt.' },
    { t: 'arrange', id: 'upwards', title: 'From folder to folder', goal: 'Print /shop/src, then /shop, and stop there.' },
    {
      t: 'make',
      id: 'sort-out',
      title: 'Read the address',
      task: 'Line 1: the installed packages. For each address below, print `file` (`./` or `../`), `built in` (`node:`), `package` and its name, or `not found`. A package name ends at the first `/`, with `@` in front at the second.',
      tests: [
        { input: 'tea @om/cups\n./tea\nnode:fs\ntea/green\n@om/cups/big\nmilk\n', output: 'file\nbuilt in\npackage tea\npackage @om/cups\nnot found\n' },
        { input: 'milk\n../a.mjs\nmilk\ntea/milk\n', output: 'file\npackage milk\nnot found\n' },
      ],
      hints: ['`startsWith` for the first two kinds.', 'Split at `/`. The name is the first part, or the first two joined again.', '`const name = parts.slice(0, a[0] === "@" ? 2 : 1).join("/");`'],
      slips: [
        { id: 'whole', out: ['file\nbuilt in\nnot found\nnot found\nnot found\n', 'file\npackage milk\nnot found\n'], say: 'tea/green is a file in the package tea. Look for the name only.' },
        { id: 'scope', out: ['file\nbuilt in\npackage tea\nnot found\nnot found\n', 'file\npackage milk\nnot found\n'], say: '@om/cups has two parts, and both belong to the name.' },
        { id: 'up', out: ['file\nbuilt in\npackage tea\npackage @om/cups\nnot found\n', 'not found\npackage milk\nnot found\n'], say: '../a.mjs is a file, too, one folder up.' },
      ],
    },
    { t: 'check', ids: ['jsmo-fi-match', 'jsmo-fi-from', 'jsmo-fi-two'] },
    {
      t: 'deeper',
      title: 'Why node_modules gets so big',
      blocks: [
        {
          t: 'md',
          md: `Two of your packages may need different versions of a third one. Because the search begins beside the file that asks, each can have its own copy in its own \`node_modules\`. That solves the problem, at the price of a big folder.

In package.json, \`"exports"\` says which files of a package others may import. All others stay private.

Import with \`node:fs\` rather than \`fs\`: then nobody can slip in a package of the same name.

In a browser there is no search. \`import "tea"\` works only with an *import map* in the page, or a bundler such as Vite that does the searching beforehand.

Never put \`node_modules\` into git. \`package-lock.json\` belongs in there: with it, \`npm ci\` rebuilds the folder exactly.

Read more: [Resolution algorithm](https://nodejs.org/api/esm.html#resolution-algorithm) and [Packages](https://nodejs.org/api/packages.html) in the Node docs. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/10_modules.html), chapter 10. Flanagan, *JavaScript: The Definitive Guide*, chapter 10.`,
        },
      ],
    },
  ],
}

const which: Page = {
  id: 'two-systems',
  title: 'Two systems, one language',
  summary: 'Older code says require, newer code says import. You will meet both.',
  blocks: [
    { t: 'viz', algo: 'pl-js-mod-which', caption: 'Then cart.mjs with "commonjs". Who wins?' },
    { t: 'syntax', id: 'require', title: 'The older system' },
    { t: 'project', id: 'mixed', title: 'New imports old', say: 'What does the default import get?' },
    {
      t: 'lab',
      id: 'same-one',
      title: 'Asked for twice',
      ask: {
        q: 'What is printed?',
        options: ['false', 'An error', 'true'],
        miss: ['The file does not run a second time.', 'You may ask as often as you like.', ''],
        answer: 2,
        why: 'The first require runs the file and keeps the result. The second one gets the same object.',
      },
    },
    { t: 'breakit', id: 'exports', title: 'Nothing arrives', say: 'It should print { price: 20 }.' },
    {
      t: 'make',
      id: 'own-require',
      title: 'Write your own require',
      task: 'Each file is a function here. `load(name)` makes `module = { exports: {} }`, runs the file with it and gives back `module.exports`. Every file runs **once**: keep its module. It must work for files that load each other, too.',
      tests: [
        { input: 'prices cart prices\n', output: 'prices runs\ncart runs\n{"tea":20}\n{"total":60}\n{"tea":20}\n' },
        { input: 'ping\n', output: 'ping runs\npong runs\n{"to":"pong"}\n' },
      ],
      hints: ['`const cache = {};` outside. If the name is in there, return its exports.', '`files[name](module, module.exports, load);` runs the file.', 'Put the module into the cache **before** you run the file.'],
      slips: [
        { id: 'again', out: ['prices runs\ncart runs\nprices runs\nprices runs\n{"tea":20}\n{"total":60}\n{"tea":20}\n', { stops: 'RangeError' }], say: 'prices ran several times. Keep what a file has given you.' },
        { id: 'late', out: ['prices runs\ncart runs\n{"tea":20}\n{"total":60}\n{"tea":20}\n', { stops: 'RangeError' }], say: 'ping loads pong, and pong loads ping. Remember the module before the file runs.' },
        { id: 'first-object', out: ['prices runs\ncart runs\n{"tea":20}\n{}\n{"tea":20}\n', 'ping runs\npong runs\n{"to":"pong"}\n'], say: 'cart put a new object into module.exports. Read it after the file has run.' },
      ],
    },
    { t: 'check', ids: ['jsmo-tw-ending', 'jsmo-tw-words', 'jsmo-tw-if'] },
    {
      t: 'deeper',
      title: 'What is the real difference?',
      blocks: [
        {
          t: 'md',
          md: `\`require\` is an ordinary function, invented for Node in 2009. It reads the file and runs it, there and then. \`import\` came into the language in 2015. It is not a call but part of the file's head: tools can read it without running anything. That is why bundlers can leave out what nobody uses.

Mixing them:

- \`import\` can load CommonJS files. The default is their \`module.exports\`.
- \`require\` can load modules since Node 22, unless they use \`await\` at the top.

In a module, some things are gone: \`require\`, \`module\` and \`__dirname\`. Use \`import.meta.dirname\` for the folder. And a module is always in strict mode.

For new projects, write \`"type": "module"\` into package.json.

The programs you write on this site run as CommonJS, so they say \`require("fs")\`.

Read more: [CommonJS modules](https://nodejs.org/api/modules.html) and [Interoperability](https://nodejs.org/api/esm.html#interoperability-with-commonjs) in the Node docs. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/10_modules.html), chapter 10. Flanagan, *JavaScript: The Definitive Guide*, chapter 10.`,
        },
      ],
    },
  ],
}

const order: Page = {
  id: 'order',
  title: 'Who runs first, and who later',
  summary: 'Files run from the bottom up. With import() you load one only when you need it.',
  blocks: [
    { t: 'viz', algo: 'pl-js-mod-order', caption: 'Then let a need b. Two things change.' },
    { t: 'syntax', id: 'dynamic', title: 'Load it when you need it' },
    {
      t: 'lab',
      id: 'then-loaded',
      title: 'import with brackets',
      ask: {
        q: 'In which order is it printed?',
        options: ['ready, go on', 'go on, ready', 'only go on'],
        miss: ['import() gives a promise. Its then always comes later.', '', 'The program waits for it before it ends.'],
        answer: 1,
        why: 'import() starts loading and goes on at once, like every promise.',
      },
    },
    { t: 'breakit', id: 'not-yet', title: 'A function that is none', say: 'It should print a/b.' },
    { t: 'arrange', id: 'lazy', title: 'Only when it is needed', goal: 'Print loading, start, tea.txt.' },
    {
      t: 'make',
      id: 'load-order',
      title: 'Work out the order',
      task: 'Each line says which files a file imports: `main: a b`. Files without a line import nothing. Print them in the order in which they **run**, starting from `main`. Each runs once, also in a circle.',
      tests: [
        { input: 'main: a b\na: c\nb: c d\n', output: 'c\na\nd\nb\nmain\n' },
        { input: 'main: x\nx: y\ny: x\n', output: 'y\nx\nmain\n' },
      ],
      hints: ['A function `visit(name)` that calls itself for every file it needs.', 'Print the name **after** the loop: the others go first.', 'Remember the name at the very beginning, before the loop.'],
      slips: [
        { id: 'top-down', out: ['main\na\nc\nb\nd\n', 'main\nx\ny\n'], say: 'You printed each file before those it needs. It has to wait for them.' },
        { id: 'twice', out: ['c\na\nc\nd\nb\nmain\n', { stops: 'RangeError' }], say: 'c ran twice, and a circle would go round without end. Remember who was visited.' },
        { id: 'late', out: ['c\na\nd\nb\nmain\n', { stops: 'RangeError' }], say: 'x and y import each other. Remember a file when you enter it, not when you leave.' },
      ],
    },
    { t: 'check', ids: ['jsmo-or-line', 'jsmo-or-when', 'jsmo-or-await'] },
    {
      t: 'deeper',
      title: 'Three phases',
      blocks: [
        {
          t: 'md',
          md: `A program of modules starts in three phases:

1. **Read.** Every file is loaded and searched for \`import\` lines, until none is left.
2. **Link.** Each import is tied to its export. A name that does not exist stops the program here.
3. **Run.** From the bottom up, each file once.

So \`import\` cannot stand inside an \`if\`: phase 1 happens before any condition is known. \`import()\` can stand anywhere, since it starts all three phases anew for its file.

Web apps use that a lot. The page for settings is loaded when somebody opens it. This site does so with every lesson.

At the top of a module you may write \`await\`. Everyone who imports the file then waits for it.

Read more: [import()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import) on MDN, [ES modules: a cartoon deep-dive](https://hacks.mozilla.org/2018/03/es-modules-a-cartoon-deep-dive/). Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/10_modules.html), chapter 10. Flanagan, *JavaScript: The Definitive Guide*, chapter 10.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [live, walk, which, order]
