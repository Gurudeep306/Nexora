import type { Page } from '@/learn/types'

/* Promises: the shared words. The JavaScript is in in/js.ts. */

const settle: Page = {
  id: 'settle',
  title: 'A result that comes later',
  summary: 'A promise is pending first. Then it is fulfilled or rejected, once and for ever.',
  blocks: [
    { t: 'viz', algo: 'pl-js-pro-settle', caption: 'Now let yes be the faster one.' },
    { t: 'syntax', id: 'states', title: 'Make one, use one' },
    {
      t: 'lab',
      id: 'at-once',
      title: 'What runs at once?',
      ask: {
        q: 'In which order is it printed?',
        options: ['1 2 3', '1 3 2', '1 3'],
        miss: ['', 'Only the functions in then have to wait.', 'The function runs, even if nobody waits for the promise.'],
        answer: 0,
        why: 'The function inside new Promise runs immediately. Work begins when the promise is made, not when you use it.',
      },
    },
    { t: 'breakit', id: 'lost-value', title: 'Twice as much', say: 'It should print 42.' },
    {
      t: 'make',
      id: 'wrap',
      title: 'From callback to promise',
      task: '`oven(dish, cb)` is old: it calls `cb(err, result)` when it is done. Write `bake(dish)`, which gives back a promise instead: rejected with `err` if there is one, otherwise fulfilled with `result`.',
      tests: [
        { input: 'cake\nstone\nbread\n', output: 'cake is ready\nsorry: cannot bake stone\nbread is ready\n' },
        { input: 'stone\n', output: 'sorry: cannot bake stone\n' },
      ],
      hints: ['`return new Promise((yes, no) => { … });`', 'Inside, call `oven(dish, (err, result) => { … })`.', '`if (err) no(err); else yes(result);`'],
      slips: [
        { id: 'no-err', out: ['cake is ready\nundefined\nbread is ready\n', 'undefined\n'], say: 'For stone there is an error, and it was not looked at. Hand it to no.' },
        { id: 'returned', out: ['undefined\nundefined\nundefined\n', 'undefined\n'], say: 'oven gives back nothing. Its result goes to the callback, so call yes in there.' },
        { id: 'no-return', out: [{ stops: "reading 'then'" }, { stops: "reading 'then'" }], say: 'bake makes a promise and keeps it to itself. Give it back with return.' },
      ],
    },
    { t: 'check', ids: ['jspm-se-states', 'jspm-se-twice', 'jspm-se-then'] },
    {
      t: 'deeper',
      title: 'What then gives back',
      blocks: [
        {
          t: 'md',
          md: `\`p.then(f)\` does not change p. It makes a **new promise** for the result of f:

- f returns a value: the new promise is fulfilled with it.
- f returns a promise: the new one waits for that and takes over its result.
- f throws: the new one is rejected.

That is why you can write one \`then\` after the other, instead of functions inside functions.

You rarely need \`new Promise\`. It is for turning old callback functions into promises, and Node has \`util.promisify\` for exactly this. Most newer functions, such as \`fetch\` or those in \`node:fs/promises\`, give you promises already.

Never call \`new Promise\` around something that is a promise anyway: errors get lost that way.

Read more: [Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises) on MDN, [Promise objects](https://tc39.es/ecma262/#sec-promise-objects) in the language standard. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/11_async.html), chapter 11. Flanagan, *JavaScript: The Definitive Guide*, chapter 13.`,
        },
      ],
    },
  ],
}

const aside: Page = {
  id: 'await',
  title: 'Stand aside and wait',
  summary: 'await pauses one function. The rest of the program goes on.',
  blocks: [
    { t: 'viz', algo: 'pl-js-pro-await', caption: 'Then type await make(). The tea comes in time.' },
    { t: 'syntax', id: 'async', title: 'async and await' },
    {
      t: 'lab',
      id: 'seven',
      title: 'What does it return?',
      ask: {
        q: 'What is printed?',
        options: ['7', 'Promise { 7 }', 'undefined'],
        miss: ['For the 7 you would have to await it.', '', 'It returns something at once, namely a promise.'],
        answer: 1,
        why: 'An async function always gives back a promise, even if there is nothing to wait for.',
      },
    },
    { t: 'breakit', id: 'open', title: 'The shop is closed', say: 'It should print closed.' },
    { t: 'arrange', id: 'blink', title: 'On, go, off', goal: 'Print on, go, off. The pause must not hold up the program.' },
    {
      t: 'make',
      id: 'in-order',
      title: 'One after the other',
      task: '`load(name)` gives a promise for a size. For each name, in this order, print name and size. At the end print `total` and the sum.',
      tests: [
        { input: 'tea milk sugar\n', output: 'tea 3\nmilk 4\nsugar 5\ntotal 12\n' },
        { input: 'rice\n', output: 'rice 4\ntotal 4\n' },
      ],
      hints: ['await is allowed only inside an async function. There is one: `main`.', 'Use `for … of`. It waits in each round.', '`const size = await load(name);`'],
      slips: [
        { id: 'for-each', out: ['total 0\nsugar 5\nmilk 4\ntea 3\n', 'total 0\nrice 4\n'], say: 'forEach does not wait for async functions. The total was printed before the first one was done.' },
        { id: 'no-await', out: ['tea Promise { <pending> }\nmilk Promise { <pending> }\nsugar Promise { <pending> }\ntotal 0[object Promise][object Promise][object Promise]\n', 'rice Promise { <pending> }\ntotal 0[object Promise]\n'], say: 'That is the promise, not the size. Put await in front of load.' },
      ],
    },
    { t: 'check', ids: ['jspm-aw-pause', 'jspm-aw-order', 'jspm-aw-fill'] },
    {
      t: 'deeper',
      title: 'The same thing in other words',
      blocks: [
        {
          t: 'md',
          md: `\`await p\` and \`p.then(…)\` do the same. Everything below the \`await\` is the function that \`then\` would get. The variables, the loop, the place in the code: all of it is kept until it goes on.

\`await\` works with any value. \`await 5\` gives 5, but one round of the queue later.

If the jobs do not need each other, do not let them wait for each other. Two \`await\` lines one below the other take the **sum** of both times. Start both first, and then wait: the last page of this chapter shows how.

At the top of a module (a file such as \`main.mjs\`), \`await\` is allowed without any function around it.

Read more: [async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function) and [await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/11_async.html), chapter 11. Flanagan, *JavaScript: The Definitive Guide*, chapter 13.`,
        },
      ],
    },
  ],
}

const chain: Page = {
  id: 'errors',
  title: 'When it goes wrong later',
  summary: 'A rejected promise is an error on its way. Somebody has to catch it.',
  blocks: [
    { t: 'viz', algo: 'pl-js-pro-chain', caption: 'Then try 5, and 12.' },
    { t: 'syntax', id: 'catching', title: 'Two ways to catch' },
    {
      t: 'lab',
      id: 'recover',
      title: 'After the catch',
      ask: {
        q: 'What is printed?',
        options: ['Nothing', 'no', '6'],
        miss: ['The error has been caught, so the chain goes on.', 'Nobody prints the message.', ''],
        answer: 2,
        why: 'What catch gives back is the new value. The next then does not even know that something went wrong.',
      },
    },
    { t: 'breakit', id: 'escaped', title: 'It got past the catch', say: 'It should print caught.' },
    { t: 'arrange', id: 'finally', title: 'Always close the door', goal: 'Print the message of the error first, then closed.' },
    {
      t: 'make',
      id: 'retry',
      title: 'Try again',
      task: 'Write `retry(f, n)`. It calls `f` and gives back its result. If that fails, it tries again, `n` times in all. If the last try fails too, pass that error on.',
      tests: [
        { input: '2 5\n', output: 'answer on try 3\n' },
        { input: '9 3\n', output: 'gave up: try 3 failed\n' },
      ],
      hints: ['A loop from 1 to n, with try and catch in it.', '`return await f();` leaves the loop if all goes well.', 'In catch: `if (i === n) throw e;`'],
      slips: [
        { id: 'no-await', out: ['gave up: try 1 failed\n', 'gave up: try 1 failed\n'], say: 'try saw no error, since you returned the promise without waiting. Write return await.' },
        { id: 'silent', out: ['answer on try 3\n', 'undefined\n'], say: 'After the last failure nothing was said. Whoever called must get the error.' },
        { id: 'once-more', out: ['answer on try 3\n', 'gave up: try 4 failed\n'], say: 'That was one try more than allowed.' },
      ],
    },
    { t: 'check', ids: ['jspm-er-skip', 'jspm-er-nobody', 'jspm-er-try'] },
    {
      t: 'deeper',
      title: 'Where errors get lost',
      blocks: [
        {
          t: 'md',
          md: `If a promise is rejected and nobody has a \`catch\` for it, Node stops the program: *unhandled rejection*. A browser writes it into the console, and the user sees nothing at all.

Three habits help:

1. Every chain ends with a \`catch\`, or is awaited by somebody who has one.
2. Catch where you can do something about it: try again, show a message, use a reserve value. Otherwise let it pass.
3. Throw \`Error\` objects, never plain texts. Only they know where they came from.

\`then(f, g)\` and \`then(f).catch(g)\` differ: in the first form, g does not see an error that f throws.

\`finally\` runs in both cases. It gets no value and changes none, so it is made for clearing up.

\`fetch\` is rejected only if there was no answer at all. For "404 not found" it is fulfilled, so ask \`response.ok\`.

Read more: [Error handling with promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises#error_handling) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/11_async.html), chapter 11. Flanagan, *JavaScript: The Definitive Guide*, chapter 13.`,
        },
      ],
    },
  ],
}

const together: Page = {
  id: 'together',
  title: 'Many promises at once',
  summary: 'all, allSettled, race and any turn a list of promises into one.',
  blocks: [
    { t: 'viz', algo: 'pl-js-pro-together', caption: 'Let b fail, and try all three.' },
    { t: 'syntax', id: 'four', title: 'Four ways to wait' },
    {
      t: 'lab',
      id: 'mixed',
      title: 'Not even a promise',
      ask: {
        q: 'What is printed?',
        options: ['An error', '[ 2 ]', '[ 1, 2 ]'],
        miss: ['Plain values are welcome. They count as ready.', 'Nothing is left out.', ''],
        answer: 2,
        why: 'A plain value counts as a promise that is fulfilled already.',
      },
    },
    { t: 'breakit', id: 'map-async', title: 'Double them all', say: 'It should print [ 2, 4 ].' },
    {
      t: 'make',
      id: 'report',
      title: 'Load them all, and report',
      task: 'Load all names **at the same time**. When all are decided, print for each, in the order of the input, `tea ok 3` or `stone failed`. The last line is there already: it says how many ran at once.',
      tests: [
        { input: 'tea stone milk\n', output: 'tea ok 3\nstone failed\nmilk ok 4\nat once 3\n' },
        { input: 'rice dal\n', output: 'rice ok 4\ndal ok 3\nat once 2\n' },
      ],
      hints: ['`names.map(load)` starts them all and gives a list of promises.', '`await Promise.allSettled(…)` never fails.', 'Each result has a `status`, "fulfilled" or "rejected", and a `value`.'],
      slips: [
        { id: 'one-by-one', out: ['tea ok 3\nstone failed\nmilk ok 4\nat once 1\n', 'rice ok 4\ndal ok 3\nat once 1\n'], say: 'With await in the loop, each one waits for the one before. Start all of them first.' },
        { id: 'as-ready', out: ['stone failed\nmilk ok 4\ntea ok 3\nat once 3\n', 'rice ok 4\ndal ok 3\nat once 2\n'], say: 'Each line was printed when its job was ready. Wait for all, then print in order.' },
        { id: 'all', out: [{ stops: 'cannot load stone' }, 'rice ok 4\ndal ok 3\nat once 2\n'], say: 'Promise.all gives up at the first failure. allSettled waits for all of them.' },
      ],
    },
    { t: 'check', ids: ['jspm-to-match', 'jspm-to-time', 'jspm-to-order'] },
    {
      t: 'deeper',
      title: 'Nobody stops the others',
      blocks: [
        {
          t: 'md',
          md: `When \`race\` or \`all\` is decided, the other jobs simply go on. A promise is only a note about a result. It has no off switch. To really stop a \`fetch\`, hand it a signal: \`fetch(url, { signal: AbortSignal.timeout(5000) })\`.

\`race\` with a timer is the classic way to say "at most five seconds".

If all fail, \`any\` is rejected with an \`AggregateError\`. The single errors are in its list \`errors\`.

Do not start ten thousand requests with one \`map\`. Take portions of ten or twenty: \`await Promise.all(portion.map(load))\` in a loop.

If the second job needs the result of the first, there is nothing to win: write two \`await\` lines.

Read more: [Promise concurrency](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise#promise_concurrency) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/11_async.html), chapter 11. Flanagan, *JavaScript: The Definitive Guide*, chapter 13.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [settle, aside, chain, together]
