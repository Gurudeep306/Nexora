import type { Page } from '@/learn/types'

/* Modules in depth, after the path stop on modules. The JavaScript is in in/js.ts. */

const live: Page = {
  id: 'names',
  title: 'Names with a view',
  summary: 'An import is not a copy. And there are two ways to hand something out.',
  blocks: [
    {
      t: 'start',
      title: 'A window into the next room',
      scene: 'Next door hangs a score board. You can copy the number onto a slip. Or you look through a window: then you always see what stands there now.',
      before: 'Before modules, all scripts of a page shared one space for names, and had to stand in the right order.',
      trouble: 'Any script could change a name of another one, and nobody could tell who needed what.',
      idea: 'Each file is a room. It **exports** what others may see. An **import** is a window: it shows the **value of now**.',
      like: [
        ['house', 'A room of its own', 'a **module**'],
        ['eye', 'The window', '`import { n }`'],
        ['note', 'A copy on a slip', '`const copy = n`'],
      ],
      terms: [
        ['Module', 'A file with its own names. Others see only what it exports.'],
        ['Named export', 'Handed out under its own name. There can be many.'],
        ['Default export', 'The one main thing of a file.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-mod-story-board', caption: 'After each goal, look at the slip and at the window.' },
    {
      t: 'reason',
      steps: [
        ['Why does each room keep things to itself?', 'So that others can’t move them by mistake. You can tidy up without asking the whole house.'],
        ['But some of it is for others, isn’t it?', 'Yes, so you say which. You put it where it can be seen, and only that.'],
        ['How do the others get it?', 'They could write it down. Then they have what was true at that moment.'],
        ['What is better if it changes?', 'A window. Whoever looks through it sees the number that hangs there now.'],
        ['May I change the board through the window?', 'No, you only look. Only the people in that room write on it. So you always know who changed it.'],
        ['What are the words in JavaScript?', 'A file is a **module**. **`export`** puts something at the window, **`import`** looks through it.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-mod-live', caption: 'Any numbers: n and the copy part ways.' },
    { t: 'syntax', id: 'forms', title: 'All the forms' },
    {
      t: 'recipe',
      title: 'How to share between files',
      steps: [
        ['Write `export` before what others may use.', 'All the rest stays inside, and you can change it freely.'],
        ['Import it by name: `import { total } from "./shop.mjs"`.', 'A name that does not exist is refused before the program starts.'],
        ['Is there one main thing? Make it the default.', 'Whoever imports it chooses the name.'],
        ['Need another name here? `total as sum`.', 'Two files may use the same name.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Taken out is not imported',
      goal: 'It looks almost the same. What is the difference?',
      lab: 'taken-out',
      rows: [
        { do: 'The object has n, and it is 0.', now: { 'count.n': '0' } },
        { do: '`const { n } = count` makes a new variable with the value of now.', now: { 'count.n': '0', n: '0' } },
        { do: '`add` raises the field in the object. The variable knows nothing of it.', now: { 'count.n': '1', n: '0' } },
        { do: 'Print both. An import would have shown 1.', now: { 'count.n': '1', n: '0' }, out: '0 1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'From 10 on',
          ask: 'n begins at 10, and 7 is added. What do n and the copy show?',
          algo: 'pl-js-mod-live',
          input: { s: '10', k: '7' },
          answer: 'n shows 17, the copy still 10. The import looks through the window, the copy is a slip.',
        },
        {
          title: 'Two files count together',
          ask: '`count.mjs` exports `n` and `add()`. Files a and b both import it, and each calls `add()` once. What does b see in `n`?',
          work: [
            '`count.mjs` runs only once, so there is one `n`.',
            'a calls `add()`: 1. b calls `add()`: 2.',
            'Both look through a window at the same number.',
          ],
          answer: '2. They share one module, not one each.',
        },
        {
          title: 'A name that is not there',
          ask: '`import { totl } from "./shop.mjs"`. The file exports `total`. When do you notice?',
          work: [
            'Before anything runs, all imports are checked.',
            '`totl` is not at the window.',
            'So not one line of your program is run.',
          ],
          answer: 'At once: a SyntaxError that names `totl`. With an object, you would only get `undefined`, much later.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every project of more than one file', 'Prices in one file, the page in another.'],
        ['Hiding details', 'A helper without `export` can be changed without asking anybody.'],
      ],
      avoid: [
        'A program of thirty lines. One file is easier to read.',
      ],
    },
    { t: 'breakit', id: 'exact', title: 'Just the name of the file', say: 'It should print tea.txt.' },
    {
      t: 'recap',
      mistakes: [
        ['Assigning to an import: `n = 5`.', 'TypeError: Assignment to constant variable.', 'Only the file that owns it may change it. Export a function for that.'],
        ['Writing the default in braces: `import { Shop }`.', 'A SyntaxError: there is no such export.', '`import Shop from …`, without braces.'],
      ],
      points: [
        'What is not exported stays in the file.',
        'Named: in braces, the name must match.',
        'Default: without braces, any name.',
        'An import shows the value of now and cannot be written.',
      ],
    },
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
    {
      t: 'start',
      title: 'Home first, then grandma’s',
      scene: 'You look for the big pot. First in your kitchen. Not there? Then one floor up, at your parents’. Then on the top floor, at grandma’s.',
      before: 'Without packages, you copy other people’s files into your project by hand.',
      trouble: 'Nobody knows which version it is, and repaired mistakes never reach you.',
      idea: 'The **beginning of the address** says where to look: `./` for **your files**, `node:` for **built in**, a plain name for a **package**.',
      like: [
        ['house', 'In your own kitchen', '`./prices.mjs`'],
        ['wrench', 'It came with the flat', '`node:fs`'],
        ['steps', 'Floor by floor upwards', 'a package, searched in each `node_modules`'],
      ],
      terms: [
        ['Package', 'A folder with somebody’s code and a `package.json`.'],
        ['node_modules', 'The folder where installed packages lie.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-mod-story-pot', caption: 'Floor by floor. Now nobody has a pot.' },
    {
      t: 'reason',
      steps: [
        ['How do you find a pot if nobody tells you where it is?', 'You begin close by, because that is where it should be. Only then do you go further.'],
        ['Why upwards, floor by floor?', 'What is on an upper floor belongs to all below it. One big pot at grandma’s serves the whole house.'],
        ['Two floors have one. Which do you take?', 'The nearest. You don’t even learn of the other one, because you stop searching.'],
        ['When do you give up?', 'On the top floor. There is nothing above, so you say clearly: there is none.'],
        ['And if you know exactly where it is?', 'Then you don’t search. “In the cupboard under my sink” leads straight there.'],
        ['How does this look in an address?', '`./pot.mjs` leads straight there. A plain name is searched for, upwards, in each **`node_modules`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-mod-walk', caption: 'Now install it nowhere.' },
    { t: 'syntax', id: 'kinds', title: 'What stands after from' },
    {
      t: 'recipe',
      title: 'How an address is read',
      steps: [
        ['Does it begin with `./` or `../`? It is a file.', 'It is searched from the file in which the import stands.'],
        ['Does it begin with `node:`? It is built into Node.', 'Nothing has to be installed.'],
        ['Otherwise it is a package.', 'Node looks in `node_modules` here, then one folder up, and so on.'],
        ['In the package, `package.json` names the file to start with.', 'The field `exports` also says what others may load.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two dots in a path',
      goal: 'Where does ../data lead?',
      lab: 'join',
      rows: [
        { do: 'Begin in the folder `/shop/src`.', now: { full: '/shop/src' } },
        { do: '`..` goes one folder up.', now: { full: '/shop' } },
        { do: 'Then into data, to the file.', now: { full: '/shop/data/a.json' } },
        { do: 'Print the path.', now: { full: '/shop/data/a.json' }, out: '/shop/data/a.json' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'One floor up',
          ask: 'tea is installed in /shop/src. How many folders does Node look into?',
          algo: 'pl-js-mod-walk',
          input: { at: '/shop/src' },
          answer: 'Two. It is not in the first, but in the second. /shop is not looked at any more.',
        },
        {
          title: 'Two versions of the same package',
          ask: '`/shop/node_modules` holds tea 2. `/shop/old/node_modules` holds tea 1. Which one does `/shop/old/menu.mjs` get?',
          work: [
            'The search starts in the folder of the file: `/shop/old`.',
            'There is a `node_modules` with tea in it: version 1.',
            'It stops there and never sees version 2.',
          ],
          answer: 'tea 1. A file in `/shop` gets tea 2.',
        },
        {
          title: 'From which folder?',
          ask: '`/shop/src/main.mjs` says `import "../lib/a.mjs"`. You start it from `/home`. Which file is loaded?',
          work: [
            'The path starts at the file with the import: `/shop/src`.',
            '`..` leads to `/shop`, then into `lib`.',
            'Where you started the program does not matter.',
          ],
          answer: '`/shop/lib/a.mjs`',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Using other people’s work', '`npm install` puts a package into `node_modules`.'],
        ['Built-in tools', 'Files, paths and servers come with Node.'],
      ],
      avoid: [
        'Three lines would do it. Each package is code of strangers that you have to keep up to date.',
      ],
    },
    { t: 'breakit', id: 'own-folder', title: 'Where is path?', say: 'It should print a.txt.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the ending: `import "./prices"`.', 'Node’s import does not find the file.', 'Write it: `./prices.mjs`.'],
        ['Thinking the path starts where you started the program.', 'It works in one folder and not in another.', 'It starts at the file with the import in it.'],
      ],
      points: [
        '`./` and `../`: files of yours.',
        '`node:`: built in.',
        'A plain name: a package, searched upwards.',
        '`exports` decides what a package shows.',
      ],
    },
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

Import with \`node:fs\` rather than \`fs\`: a reader sees at once that nothing has to be installed. Some newer ones, such as \`node:test\` and \`node:sqlite\`, exist only with \`node:\`.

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
    {
      t: 'start',
      title: 'Two kinds of plug',
      scene: 'You bring a lamp from abroad. The current is the same, but the plug is different. With an adapter it works. You must only know which plug you hold.',
      before: 'JavaScript had no modules at first. Node took one that others had just designed: `require`.',
      trouble: 'In 2015 the language got `import`. Since then there are two, and mixing them up gives puzzling errors.',
      idea: 'Look at the file: **`.cjs` means `require`, `.mjs` means `import`**. For `.js`, `package.json` decides.',
      like: [
        ['plug', 'The older plug', '`require` and `module.exports`'],
        ['plug', 'The newer plug', '`import` and `export`'],
        ['tag', 'The label tells you which one', '`.cjs`, `.mjs` or `"type"`'],
      ],
      terms: [
        ['CommonJS', 'The older system: `require` and `module.exports`.'],
        ['ES modules', 'The one of the language: `import` and `export`.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-mod-story-plug', caption: 'Each lamp has a tag. Which ones need an adapter?' },
    {
      t: 'reason',
      steps: [
        ['Why are there two plugs at all?', 'When the first lamps were sold, there was no common plug yet. So the makers thought up their own.'],
        ['Why not throw away the old ones?', 'There are far too many of them, and they work well. Nobody wants to buy all new.'],
        ['What must I know about a lamp, then?', 'Only which plug it has. The rest, the light, is the same.'],
        ['How do I see it, if both look alike?', 'There is a tag on it. If there is none, ask in the house: which kind is usual here?'],
        ['Can an old one be used in a new house?', 'Yes, with an adapter. The other way round it is more trouble. So for new things, take the new plug.'],
        ['Which are the two in JavaScript?', '**CommonJS** with `require` is the older one. **ES modules** with `import` belong to the language.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-mod-which', caption: 'Then cart.mjs with "commonjs". Who wins?' },
    { t: 'syntax', id: 'require', title: 'The older system' },
    {
      t: 'recipe',
      title: 'Which one do I have?',
      steps: [
        ['Look at the ending. `.mjs`: import. `.cjs`: require.', 'The ending always wins.'],
        ['With `.js`, look for `"type"` in the nearest `package.json`.', '`"module"` stands for import, `"commonjs"` for require.'],
        ['Use only the words of that system in the file.', '`require` does not exist in an ES module.'],
        ['New project? Take `import`.', 'It works in browsers, too, and finds wrong names before the start.'],
        ['Need an old file? Just import it.', 'What it put into `module.exports` is the default.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Loaded twice, or once?',
      goal: 'Two times require, the same name.',
      lab: 'same-one',
      rows: [
        { do: 'The first `require` loads the module and keeps its exports.', now: { kept: 'node:path', a: 'object 1' } },
        { do: 'The second one finds it there and hands out the same object.', now: { kept: 'node:path', a: 'object 1', b: 'object 1' } },
        { do: 'Compare the two.', now: { a: 'object 1', b: 'object 1' }, out: 'true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The ending against the setting',
          ask: 'The file is called cart.cjs, and package.json says `"module"`. Who wins?',
          algo: 'pl-js-mod-which',
          input: { name: 'cart.cjs', type: 'module' },
          answer: 'The ending: `.cjs` is always `require`. `"type"` only counts for `.js`.',
        },
        {
          title: 'Nothing is said',
          ask: 'A folder has `shop.js`, and its `package.json` has no `"type"`. In `shop.js` stands `require("node:fs")`. Does it work?',
          work: [
            'The ending `.js` leaves it open.',
            '`"type"` is missing. Then the older system is meant.',
            '`require` belongs to the older system.',
          ],
          answer: 'Yes. If you want `import`, add `"type": "module"`.',
        },
        {
          title: 'An error to read',
          ask: '“ReferenceError: require is not defined.” What do you look at first?',
          work: [
            '`require` is missing, so the file counts as an ES module.',
            'Why? Its name ends in `.mjs`, or `"type"` says `"module"`.',
            'Either write `import`, or call the file `.cjs`.',
          ],
          answer: 'At the ending of the file, and then at `"type"`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Older projects', 'Many Node programs and their settings files are written with `require`.'],
        ['Packages for both', 'A package can offer a file for each system.'],
      ],
      avoid: [
        'Mixing both in one new project without need. Choose one.',
      ],
    },
    { t: 'breakit', id: 'exports', title: 'Nothing arrives', say: 'It should print { price: 20 }.' },
    {
      t: 'recap',
      mistakes: [
        ['Using `require` in a `.mjs` file.', 'ReferenceError: require is not defined.', 'Write `import`.'],
        ['Writing `import` at the top of a `.cjs` file.', 'A SyntaxError: it is only allowed in modules.', 'Rename the file to `.mjs`, or use `require`.'],
      ],
      points: [
        '`require` gives what is in `module.exports`.',
        '`import` belongs to the language, and to browsers.',
        'The ending decides, then `"type"`.',
        'Each file runs once, in both systems.',
      ],
    },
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
          md: `\`require\` is an ordinary function. It comes from CommonJS, begun in 2009 for JavaScript outside the browser, and Node took it over. It reads the file and runs it, there and then. \`import\` came into the language in 2015. It is not a call but part of the file's head: tools can read it without running anything. That is why bundlers can leave out what nobody uses.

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
    {
      t: 'start',
      title: 'The roof waits for the walls',
      scene: 'A house grows from the ground: first the floor, then the walls, then the roof. The garden house can wait until somebody wants it.',
      before: 'Without an order, a file might use something that does not exist yet.',
      trouble: 'And if everything is loaded at the start, the visitor waits for parts that may never be used.',
      idea: 'A file runs **after all the files it imports**. What is needed only sometimes, you fetch later with **`import()`**.',
      like: [
        ['layers', 'Floor, walls, roof', 'the imported files run first'],
        ['flag', 'The roof comes last', 'your main file'],
        ['clock', 'The garden house, on demand', '`await import("./chart.mjs")`'],
      ],
      terms: [
        ['Dynamic import', '`import()` with brackets: it loads while the program runs, and gives a promise.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-mod-story-house', caption: 'You ask for the roof. What is built first?' },
    {
      t: 'reason',
      steps: [
        ['You want a roof. Why not begin with it?', 'It would fall down. It rests on the walls, so the walls must stand.'],
        ['And the walls?', 'They need the floor. So you ask down and down, until something needs nothing else.'],
        ['What is built first, then?', 'The thing you asked for last. You go down with the question, and come up with the work.'],
        ['The garage needs the same floor. Is it built a second time?', 'No, it is there. You only look and see that it is done.'],
        ['And the garden house?', 'Nobody needs it on the first day. If you build it now, everybody moves in later. So it waits until somebody asks.'],
        ['How does a program say these two things?', 'An **`import`** at the top says “I rest on this”. **`import()`** with brackets says “fetch it when I ask”.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-mod-order', caption: 'Then let a need b. Two things change.' },
    { t: 'syntax', id: 'dynamic', title: 'Load it when you need it' },
    {
      t: 'recipe',
      title: 'Who runs when?',
      steps: [
        ['Start at the main file and look at its imports.', 'They must be ready before it runs.'],
        ['Do the same for each of them, from top to bottom.', 'A file that needs nothing runs first.'],
        ['Skip a file that has run already.', 'Each one runs once, however many need it.'],
        ['Big and rarely used? Load it with `await import(…)`.', 'The start is quicker. The part comes when it is asked for.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Loading while the program goes on',
      goal: 'Which line comes first?',
      lab: 'then-loaded',
      rows: [
        { do: '`import()` starts loading and gives a promise.', now: { promise: 'pending' } },
        { do: 'The program does not wait.', now: { promise: 'pending' }, out: 'go on' },
        { do: 'The module is there, and the promise calls its function.', now: { promise: 'fulfilled' }, out: 'ready' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'When a needs b',
          ask: 'Now file a needs b. Which file runs first?',
          algo: 'pl-js-mod-order',
          input: { x: 'b' },
          answer: 'b, and only then a. Whoever is needed comes before the one that needs it.',
        },
        {
          title: 'Two that need the same one',
          ask: '`main` imports a and b, and both import c. c prints “c”, a prints “a”, and so on. What is printed?',
          work: [
            'main needs a first. a needs c. c needs nothing: it runs.',
            'Then a runs.',
            'b needs c as well, but that has run. So b runs.',
            'Last comes main.',
          ],
          answer: '`c a b main`. There is only one c.',
        },
        {
          title: 'A chart that hardly anybody opens',
          ask: 'A chart loads in 2 seconds, the rest in half a second. One visitor in ten opens the chart. What do you do?',
          work: [
            'With a normal import, all ten wait 2.5 seconds.',
            'With `await import("./chart.mjs")` in the click, the page is there after half a second.',
            'Only the one who clicks waits for the chart.',
          ],
          answer: 'Load it at the click. Nine out of ten never wait for it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Big parts of a page', 'A chart or an editor is loaded at the click that opens it.'],
        ['Only if needed', 'A language file for the language of this visitor.'],
      ],
      avoid: [
        'Small files that are always needed. A normal import at the top is simpler.',
      ],
    },
    { t: 'breakit', id: 'not-yet', title: 'A function that is none', say: 'It should print a/b.' },
    {
      t: 'recap',
      mistakes: [
        ['Two files that import each other and use each other at once.', 'A ReferenceError: the other one is not finished.', 'Put what both need into a third file.'],
        ['Importing a file in two places and expecting it to run twice.', 'It runs once.', 'Export a function and call it twice.'],
      ],
      points: [
        'First the files you import, then yours.',
        'Each file runs once.',
        '`import()` gives a promise for the exports.',
        'The default export is found under `default`.',
      ],
    },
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
