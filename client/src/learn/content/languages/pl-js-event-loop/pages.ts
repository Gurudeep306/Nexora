import type { Page } from '@/learn/types'

/* The event loop: the shared words. The JavaScript is in in/js.ts. */

const later: Page = {
  id: 'later',
  title: 'First this, then the queue',
  summary: 'One thread runs your program to its end. Everything for later stands in line.',
  blocks: [
    { t: 'viz', algo: 'pl-js-loop-later', caption: 'Any number of milliseconds, the same order.' },
    { t: 'syntax', id: 'timers', title: 'Say it later' },
    {
      t: 'lab',
      id: 'two-timers',
      title: 'Two timers',
      ask: {
        q: 'In which order is it printed?',
        options: ['a b c', 'c b a', 'c a b'],
        miss: ['c is no timer. It runs while the program runs.', '', 'b waits only 10 ms.'],
        answer: 1,
        why: 'First the program itself, then whichever timer is ready first.',
      },
    },
    { t: 'breakit', id: 'too-soon', title: 'What is the result?', say: 'It should print 42.' },
    { t: 'arrange', id: 'cancel', title: 'Wait until they stop typing', goal: 'Somebody types cat. Search only after a pause: it prints search cat.' },
    {
      t: 'make',
      id: 'reminders',
      title: 'Remind me',
      task: 'Each line has a word and a number of milliseconds. Set a timer for each, which prints the word. After setting them, print how many there are: `3 set`. That is the first line of the output.',
      tests: [
        { input: 'tea 40\ncall 10\nwalk 25\n', output: '3 set\ncall\nwalk\ntea\n' },
        { input: 'sleep 5\n', output: '1 set\nsleep\n' },
      ],
      hints: ['`setTimeout(f, ms)` wants a function, not the result of a call.', '`() => console.log(word)` is such a function.', '`const` inside the loop gives every timer a word of its own.'],
      slips: [
        { id: 'called', out: [{ stops: 'ERR_INVALID_ARG_TYPE' }, { stops: 'ERR_INVALID_ARG_TYPE' }], say: 'console.log(word) runs right away, and setTimeout gets what it returns: nothing. Wrap it into a function.' },
        { id: 'shared', out: ['3 set\nwalk\nwalk\nwalk\n', '1 set\nsleep\n'], say: 'All timers print the last word. They share one variable. Declare it with const inside the loop.' },
        { id: 'at-once', out: ['3 set\ntea\ncall\nwalk\n', '1 set\nsleep\n'], say: 'Nobody waits: the milliseconds do not reach the timer.' },
      ],
    },
    { t: 'check', ids: ['jsel-la-zero', 'jsel-la-order', 'jsel-la-interrupt'] },
    {
      t: 'deeper',
      title: 'What the event loop is',
      blocks: [
        {
          t: 'md',
          md: `The event loop is a very simple loop, built into the browser and into Node: *Is the thread free? Take the next function from the queue, run it to its end, and look again.* Clicks, timers, finished downloads: all of them end up in the queue as functions.

**Run to completion** is a gift. While your function runs, nobody else changes your variables. In Java or C++ with several threads, that takes locks.

If you give 0, it means "as soon as you can". Browsers wait at least 4 ms when timers set timers again and again, and longer in a tab nobody looks at.

The program ends when the stack is empty and nothing is left to wait for. An interval that is never stopped keeps Node running.

Read more: [setTimeout](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout) on MDN, [The event loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick) in the Node docs. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/11_async.html), chapter 11. Flanagan, *JavaScript: The Definitive Guide*, chapter 13.`,
        },
      ],
    },
  ],
}

const queues: Page = {
  id: 'queues',
  title: 'Promises jump the queue',
  summary: 'There are two queues, and the one for promises is always emptied first.',
  blocks: [
    { t: 'viz', algo: 'pl-js-loop-queues', caption: 'Mix the letters and guess the order.' },
    { t: 'syntax', id: 'lanes', title: 'Which queue is it?' },
    {
      t: 'lab',
      id: 'one-more',
      title: 'One more, quickly',
      ask: {
        q: 'In which order is it printed?',
        options: ['1 T 2', 'T 1 2', '1 2 T'],
        miss: ['2 joins the queue of the promises, and that one is emptied to the end first.', 'The timer was set first, but its queue comes second.', ''],
        answer: 2,
        why: 'All promises run before the next timer, also those that joined just now.',
      },
    },
    { t: 'breakit', id: 'still-empty', title: 'How many are there?', say: 'It should print 1.' },
    {
      t: 'make',
      id: 'simulate',
      title: 'Be the event loop',
      task: 'The first line names what the program sets up: T for a timer, P for a promise. The other lines say what a function sets up **when it runs**: `T1: P2`. Print the names in the order in which they run.',
      tests: [
        { input: 'T1 P1 T2\nT1: P2\nP1: P3\n', output: 'P1\nP3\nT1\nP2\nT2\n' },
        { input: 'T1 P1\nP1: T2\n', output: 'P1\nT1\nT2\n' },
      ],
      hints: ['Two arrays: `P` and `T`. New names go to the end of theirs.', 'In each round: is there anything in P? Then take from P, otherwise from T.', '`shift()` takes the first one. After running it, set up what it sets up.'],
      slips: [
        { id: 'one-queue', out: ['T1\nP1\nT2\nP2\nP3\n', 'T1\nP1\nT2\n'], say: 'This is one queue for all. Promises have their own, and it goes first.' },
        { id: 'only-once', out: ['P1\nP3\nT1\nT2\nP2\n', 'P1\nT1\nT2\n'], say: 'P2 comes too late. Look for promises again after every single timer.' },
      ],
    },
    { t: 'check', ids: ['jsel-qu-sort', 'jsel-qu-which', 'jsel-qu-flood'] },
    {
      t: 'deeper',
      title: 'Tasks and microtasks',
      blocks: [
        {
          t: 'md',
          md: `The official names: a timer or a click is a **task**, a promise reaction is a **microtask**. After every task, the queue of microtasks is emptied completely, including those that arrive meanwhile. Only then does the browser draw the page or take the next task.

Why two? A promise reaction is thought of as "the rest of what I was just doing". It should run before anything else happens.

The danger: microtasks that always add another one never let a timer through, and the page freezes. With \`setTimeout\` that cannot happen, since each timer goes to the back of the line.

Do not build on the exact order between unrelated jobs. If B needs the result of A, let B wait for A.

Node has one more: \`process.nextTick\` runs even before the promises.

Read more: [Microtasks](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide) on MDN, [Event loops](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops) in the HTML standard. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/11_async.html), chapter 11. Flanagan, *JavaScript: The Definitive Guide*, chapter 13.`,
        },
      ],
    },
  ],
}

const busy: Page = {
  id: 'busy',
  title: 'When nothing moves any more',
  summary: 'While your function runs, timers and clicks have to wait.',
  blocks: [
    { t: 'viz', algo: 'pl-js-loop-busy', caption: 'Then a loop of 10 ms. The timer is on time.' },
    { t: 'syntax', id: 'blocks', title: 'What holds the thread' },
    {
      t: 'lab',
      id: 'both-late',
      title: 'Both are late',
      ask: {
        q: 'What is printed?',
        options: ['a b', 'b a', 'only a'],
        miss: ['a was set first, but b was ready first.', '', 'No timer is lost. They wait in the queue.'],
        answer: 1,
        why: 'Both have to wait for the loop. Then they come in the order in which they were ready.',
      },
    },
    { t: 'breakit', id: 'wait-loop', title: 'Wait for the flag', say: 'It should print done.' },
    {
      t: 'make',
      id: 'portions',
      title: 'In small portions',
      task: 'Add up 1 to `n`, `size` numbers at a time. After each portion print `up to 100`, and give the thread free with `setTimeout` before the next one. At the end print the sum. The `click` must get its turn after the first portion.',
      tests: [
        { input: '300 100\n', output: 'up to 100\nclick\nup to 200\nup to 300\nsum 45150\n' },
        { input: '250 100\n', output: 'up to 100\nclick\nup to 200\nup to 250\nsum 31375\n' },
      ],
      hints: ['A function `portion(from)` does numbers from there on, up to a limit.', 'The limit: `Math.min(from + size - 1, n)`.', 'Not at the end yet? `setTimeout(() => portion(to + 1));`'],
      slips: [
        { id: 'in-one-go', out: ['up to 100\nup to 200\nup to 300\nsum 45150\nclick\n', 'up to 100\nup to 200\nup to 250\nsum 31375\nclick\n'], say: 'The click had to wait to the very end. Between two portions, the thread must be free.' },
        { id: 'beyond', out: ['up to 100\nclick\nup to 200\nup to 300\nsum 45150\n', 'up to 100\nclick\nup to 200\nup to 300\nsum 45150\n'], say: 'With 250 you went on to 300. The last portion may be smaller.' },
      ],
    },
    { t: 'check', ids: ['jsel-bu-least', 'jsel-bu-which', 'jsel-bu-async'] },
    {
      t: 'deeper',
      title: 'How long is too long?',
      blocks: [
        {
          t: 'md',
          md: `A screen draws 60 pictures a second, so there are about 16 ms for each. A function that takes longer makes the page stutter. From 50 ms on, browsers speak of a **long task**, and people begin to feel it.

A server in Node has the same problem on a larger scale: while one request is being worked on, all others wait. That is why a server never uses \`readFileSync\`.

Three ways out:

1. Do less. A better algorithm is the best cure.
2. Do it in portions, as on this page.
3. Do it in another thread. A **Web Worker** (in Node: \`worker_threads\`) has its own event loop and talks to yours by messages.

\`async\` in front of a function does not help. The work still happens in the same thread.

Read more: [Long tasks](https://developer.mozilla.org/en-US/docs/Glossary/Long_task) and [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) on MDN, [Don't block the event loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop) in the Node docs. Flanagan, *JavaScript: The Definitive Guide*, chapter 15. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/11_async.html), chapter 11.`,
        },
      ],
    },
  ],
}

const side: Page = {
  id: 'side',
  title: 'Waiting side by side',
  summary: 'One thread is enough for thousands of waiting jobs.',
  blocks: [
    { t: 'viz', algo: 'pl-js-loop-side', caption: 'Change both times. The longer one decides.' },
    { t: 'syntax', id: 'callbacks', title: 'Call me when you are done' },
    {
      t: 'lab',
      id: 'interval',
      title: 'Again and again',
      ask: {
        q: 'How many lines are printed?',
        options: ['2', '3', 'It never ends'],
        miss: ['clearInterval prevents the next round, not the one that is running.', '', 'The interval is stopped in the third round.'],
        answer: 1,
        why: 'The third round runs to its end and prints. After that there is no fourth one.',
      },
    },
    { t: 'breakit', id: 'no-file', title: 'A file that is not there', say: 'It should print no file.' },
    { t: 'arrange', id: 'countdown', title: 'Count down', goal: 'Print 3, 2, 1, go, with a short pause after each number.' },
    {
      t: 'make',
      id: 'both',
      title: 'When both are ready',
      task: 'Write `both(f, g, done)`. `f` and `g` each take a function and call it later with a result. Start both at once. When **both** results are there, call `done` once with `[result of f, result of g]`.',
      tests: [
        { input: 'tea 30 milk 10\n', output: "[ 'tea', 'milk' ]\n" },
        { input: 'rice 10 dal 30\n', output: "[ 'rice', 'dal' ]\n" },
      ],
      hints: ['An array `results`, and a number `ready = 0`.', 'f writes into place 0, g into place 1, whoever comes first.', 'Each raises `ready`. The one that makes it 2 calls `done(results)`.'],
      slips: [
        { id: 'each', out: ["[ <1 empty item>, 'milk' ]\n[ 'tea', 'milk' ]\n", "[ 'rice' ]\n[ 'rice', 'dal' ]\n"], say: 'done was called twice, the first time with half of it. Count how many are ready.' },
        { id: 'push', out: ["[ 'milk', 'tea' ]\n", "[ 'rice', 'dal' ]\n"], say: 'With push, the faster one stands first. Each result needs its own place.' },
      ],
    },
    { t: 'check', ids: ['jsel-si-total', 'jsel-si-err', 'jsel-si-return'] },
    {
      t: 'deeper',
      title: 'Why this way of working won',
      blocks: [
        {
          t: 'md',
          md: `Most programs do not calculate, they wait: for a file, a database, another server. With one thread per visitor, ten thousand visitors need ten thousand threads that sleep. Node keeps one thread and ten thousand small notes: "call this when the answer is here".

Such a function, handed over to be called later, is a **callback**. In Node, its first argument is the error, or null: \`(err, data) => …\`. Always look at \`err\` first.

Callbacks inside callbacks inside callbacks are hard to read, and an error in the middle is easily lost. That is why promises were invented. They are the next chapter.

What does the waiting, if not JavaScript? The operating system, and for some jobs a few helper threads inside Node.

Read more: [Asynchronous JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing) on MDN, [Blocking and non-blocking](https://nodejs.org/en/learn/asynchronous-work/overview-of-blocking-vs-non-blocking) in the Node docs. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/11_async.html), chapter 11. Flanagan, *JavaScript: The Definitive Guide*, chapter 13.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [later, queues, busy, side]
