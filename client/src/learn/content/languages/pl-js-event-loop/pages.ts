import type { Page } from '@/learn/types'

/* The event loop: the shared words. The JavaScript is in in/js.ts. */

const later: Page = {
  id: 'later',
  title: 'First this, then the queue',
  summary: 'One thread runs your program to its end. Everything for later stands in line.',
  blocks: [
    {
      t: 'start',
      title: 'One cook, many orders',
      scene: 'A small kitchen has one cook. Orders hang on a rail. The cook finishes the dish in hand, then takes the next order. Nobody makes the cook drop a pan.',
      before: 'Without a queue, a program that has to wait stands still until the time is up.',
      trouble: 'While it waits, it can do nothing else: no click, no drawing, no second visitor.',
      idea: 'Say **what** to do and **when**, then go on. The job waits in a **queue** until the program **has nothing in hand**.',
      like: [
        ['person', 'The one cook', 'the **thread**'],
        ['ordered', 'The orders on the rail', 'the **queue**'],
        ['timer', '“In ten minutes”', '`setTimeout(f, 600000)`'],
      ],
      terms: [
        ['Thread', 'One worker that does one thing after the other. Your JavaScript has one.'],
        ['Event loop', 'Takes the next job out of the queue whenever the thread is free.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-loop-story-cook', caption: 'A new order comes in while the pan is hot. When is it cooked?' },
    {
      t: 'reason',
      steps: [
        ['What should the cook do while a dish is in the pan?', 'Finish it. Whoever jumps to another dish in the middle burns the first one.'],
        ['Then what about an order that comes in just now?', 'It must not be lost, and it must not disturb. So it is written down and hung up at the end.'],
        ['When does the cook look at the rail?', 'Only with empty hands. Then the one that has hung there longest is next.'],
        ['“Bring me tea in ten minutes”: is that a promise to the minute?', 'No. After ten minutes the order hangs on the rail. If the cook is busy then, it takes a little longer.'],
        ['What must I hand over, for something to happen later?', 'The order itself, not the cooked dish. In JavaScript that is a function without brackets: `setTimeout(tea, 600000)`.'],
        ['What do we call all this?', 'The cook is the **thread**, the rail is the **queue**, and looking at the rail again and again is the **event loop**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-loop-later', caption: 'Any number of milliseconds, the same order.' },
    { t: 'syntax', id: 'timers', title: 'Say it later' },
    {
      t: 'recipe',
      title: 'How to do something later',
      steps: [
        ['Put the work into a function.', 'JavaScript must be able to start it later.'],
        ['Hand it over: `setTimeout(f, 500)`, without brackets behind f.', 'With brackets, it would run now.'],
        ['Whatever needs the result goes into that function, too.', 'The next line of the program runs long before.'],
        ['Keep the number it returns if you may change your mind.', '`clearTimeout(id)` takes it back.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two timers and one line',
      goal: 'Which letter comes first?',
      lab: 'two-timers',
      rows: [
        { do: 'Set a timer: a in 40 ms. Nothing is printed yet.', now: { waiting: 'a 40' } },
        { do: 'Set another: b in 10 ms.', now: { waiting: 'b 10, a 40' } },
        { do: 'The last line of the program runs now.', now: { waiting: 'b 10, a 40' }, out: 'c' },
        { do: 'The program has ended. After 10 ms, b is ready.', now: { waiting: 'a 40' }, out: 'b' },
        { do: 'After 40 ms, a is ready.', now: { waiting: 'nothing' }, out: 'a' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Twenty milliseconds',
          ask: 'The timer is set to 20 now. Does the order of the lines change?',
          algo: 'pl-js-loop-later',
          input: { ms: '20' },
          answer: 'No. The program goes to its end first. The timer’s line is last, just a little later.',
        },
        {
          title: 'Brackets too many',
          ask: '`setTimeout(ring(), 1000)`. When does it ring?',
          work: [
            'With brackets, `ring()` is called while this line runs.',
            'What it gives back is handed to `setTimeout`. Mostly that is `undefined`.',
            'After one second there is nothing to call. Node even refuses: a TypeError.',
          ],
          answer: 'At once. Without brackets, it rings after a second.',
        },
        {
          title: 'Searching while you type',
          ask: 'Somebody types c, a, t, 100 ms apart. Each letter stops the old timer and starts one of 300 ms. How many searches run?',
          work: [
            'c at 0: planned for 300.',
            'a at 100: the old one is stopped. Planned for 400.',
            't at 200: stopped again. Planned for 500.',
            'No more letters come, so this one runs.',
          ],
          answer: 'One, at 500 ms, for `cat`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every page with buttons', 'A click puts a job into the queue. In between, the page rests.'],
        ['Search while you type', 'Start a timer at each letter and stop the one before. Only the last one searches.'],
      ],
      avoid: [
        'You need an exact moment. The time is the earliest one: other work may still be in hand.',
      ],
    },
    { t: 'breakit', id: 'too-soon', title: 'What is the result?', say: 'It should print 42.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting `setTimeout(f, 0)` to run at once.', 'It comes after the whole program.', 'For “now”, call `f()`.'],
        ['Trying to return something from the timer’s function.', 'Nobody receives it.', 'Use it inside, or make a promise.'],
      ],
      points: [
        'The program runs to its end first.',
        'Then the queue: whoever is ready goes first.',
        'The time is “at the earliest”.',
        'Pass the function, do not call it.',
      ],
    },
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
    {
      t: 'start',
      title: 'Finish this one first',
      scene: 'At the pharmacy, a customer has three papers. The pharmacist finishes all three, then calls the next number. A paper that turns up meanwhile is done, too.',
      before: 'With one queue only, the next step of a job would stand behind everything that was already waiting.',
      trouble: 'Between two steps, clicks and drawing would squeeze in, and a page would show a job half done.',
      idea: 'There are **two queues**. The one for **promises** is emptied **completely**, before the **next timer** gets a turn.',
      like: [
        ['form', 'The papers of this customer', 'the queue of the promises'],
        ['ticket', 'The numbers in the waiting room', 'the queue of the timers'],
        ['plus', 'A paper that turns up meanwhile', 'a new promise job: still before the next number'],
      ],
      terms: [
        ['Promise', 'An object for a result that comes later. The next chapter is about it.'],
        ['Microtask', 'A job in the queue of the promises.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-loop-story-papers', caption: 'Somebody has forgotten a paper. Is it done before the next number?' },
    {
      t: 'reason',
      steps: [
        ['What would happen if each person could hand in only one paper at a time?', 'After the first paper you would go back to the end of the line. Your things would lie there half done.'],
        ['What is better?', 'All papers of one person, one after the other. Then the next number.'],
        ['And a paper that turns up during this?', 'It belongs to the same person, so it is done as well. Otherwise the case would still be half open.'],
        ['Is there a danger in this rule?', 'Yes. If somebody finds a new paper each time, the others never get their turn.'],
        ['Where are the two lines in a program?', 'Steps that belong to a promise are the papers. Timers and clicks are the numbers in the waiting room.'],
        ['So what is the order?', 'The program first, then **all** the promise steps, then **one** timer. And again all the promise steps.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-loop-queues', caption: 'Mix the letters and guess the order.' },
    { t: 'syntax', id: 'lanes', title: 'Which queue is it?' },
    {
      t: 'recipe',
      title: 'How to work out the order',
      steps: [
        ['Go through the program to its end. All normal lines run now.', 'Nothing in a queue may interrupt them.'],
        ['Then empty the queue of the promises, one by one.', 'It goes before the timers.'],
        ['Does one of them add another promise? It still belongs to this round.', 'The queue must be empty before you go on.'],
        ['Take one timer. Then look at the promises again.', 'This check comes after each single timer.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A job adds another job',
      goal: 'When does the 2 come, before or after T?',
      lab: 'one-more',
      rows: [
        { do: 'T goes into the queue of the timers.', now: { timers: 'T' } },
        { do: '1 goes into the queue of the promises.', now: { timers: 'T', promises: '1' } },
        { do: 'The program ends. The promises go first: print 1. It adds the 2.', now: { timers: 'T', promises: '2' }, out: '1' },
        { do: 'That queue is not empty yet, so go on.', now: { timers: 'T', promises: '(empty)' }, out: '2' },
        { do: 'Now it is the turn of the timer.', now: { timers: '(empty)', promises: '(empty)' }, out: 'T' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two timers in front',
          ask: 'The lines are T, T, P, S: two timers, a promise, a normal line. What is printed first, and what second?',
          algo: 'pl-js-loop-queues',
          input: { o: 'TTPS' },
          answer: 'S, then P, then the two timers. Being written first does not help a timer.',
        },
        {
          title: 'A promise inside of a timer',
          ask: 'Two timers wait: T1 and T2. While T1 runs, it adds a promise step P. Which comes next, T2 or P?',
          work: [
            'T1 runs to its end.',
            'After each single timer, the queue of the promises is looked at.',
            'P is in it, so P runs.',
            'Only then does T2 get its turn.',
          ],
          answer: 'T1, P, T2.',
        },
        {
          title: 'Why the page shows only the last text',
          ask: 'A function writes “loading” on the page, then calculates for a second, then writes “ready”. What does the visitor see?',
          work: [
            'The browser draws only when it gets the thread.',
            'During the function it doesn’t get it.',
            'At the end the text is already “ready”.',
          ],
          answer: 'Nothing for a second, then `ready`. Give the thread free after “loading”.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Drawing a page', 'The browser draws only when this queue is empty, so several changes appear together.'],
        ['Reading other people’s code', 'You can say in which order the lines are printed.'],
      ],
      avoid: [
        'Your program is only right if the queues run in this order. Say it with `await`: first this, then that.',
      ],
    },
    { t: 'breakit', id: 'still-empty', title: 'How many are there?', say: 'It should print 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Adding promise jobs without end.', 'Timers never get a turn, and a page freezes.', 'For long work in pieces, use `setTimeout` between them.'],
        ['Thinking `setTimeout(f, 0)` beats a promise.', 'The promise comes first.', 'First the program, then promises, then timers.'],
      ],
      points: [
        'Three steps: program, promises, one timer. Then again.',
        'The queue of the promises is always emptied completely.',
        'New ones that join are done in the same round.',
        '`.then` never runs right away, even if the result is there.',
      ],
    },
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
    {
      t: 'start',
      title: 'One till, and 300 coins',
      scene: 'A shop has one till. A customer pays with 300 small coins. Behind them stand people with exact change. They need seconds, but they all wait.',
      before: 'Without thinking of the others, you run a long calculation in one go.',
      trouble: 'Buttons do nothing, timers are late, and on a server all visitors wait for one.',
      idea: 'Your function holds the **only thread** until it ends. So **keep it short**: cut long work into pieces, or give it to somebody else.',
      like: [
        ['shop', 'The one till', 'the **thread**'],
        ['coins', 'Counting 300 coins', 'a long loop'],
        ['people', 'Let one in after every 20 coins', '`setTimeout(next)` between portions'],
      ],
      terms: [
        ['To block', 'To hold the thread so that nothing else can run.'],
        ['Worker', 'A second thread for heavy work. It has its own program.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-loop-story-till', caption: 'How long does the last one wait? Then let the coins be counted in portions.' },
    {
      t: 'reason',
      steps: [
        ['Who suffers from the 300 coins?', 'Not the one who pays with them. The people behind, who need only a minute each.'],
        ['Would a faster shopkeeper help?', 'A little. But with 3,000 coins you are back where you were. The line still stands while somebody counts.'],
        ['Can the others go first?', 'Not in the middle of a coin. But after each small pile there is a good moment to let one through.'],
        ['What does the coin customer lose by that?', 'A few minutes. The work is the same, only with short breaks. The others win much more.'],
        ['And if there are really very many coins?', 'Then take them to a second room, where somebody else counts. The till stays free.'],
        ['How do these two ways look in a program?', 'Portions with **`setTimeout`** between them, or a second thread: a **Worker**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-loop-busy', caption: 'Then a loop of 10 ms. The timer is on time.' },
    { t: 'syntax', id: 'blocks', title: 'What holds the thread' },
    {
      t: 'recipe',
      title: 'What to do with long work',
      steps: [
        ['Find out what takes long: waiting, or calculating?', 'Each needs another remedy.'],
        ['Waiting for a file or a server: use the way without Sync.', 'The thread is free while somebody else reads.'],
        ['Calculating: cut it into portions.', 'After each one, `setTimeout(next)` lets the others in.'],
        ['Very much to calculate: a Worker.', 'It runs beside your program, not in it.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A loop that holds everybody up',
      goal: 'Two timers are ready early. When do they run?',
      lab: 'both-late',
      rows: [
        { do: 'Set a for 20 ms and b for 5 ms.', now: { waiting: 'b 5, a 20' } },
        { do: 'The loop holds the thread for 60 ms. Both timers become ready meanwhile, and wait.', now: { waiting: 'b, a: ready' } },
        { do: 'The loop ends at 60 ms. b was ready first.', now: { waiting: 'a: ready' }, out: 'b' },
        { do: 'Then a, right behind it, instead of at 20 ms.', now: { waiting: 'nothing' }, out: 'a' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Twenty milliseconds of loop',
          ask: 'The loop runs for 20 ms. When does the timer get its turn?',
          algo: 'pl-js-loop-busy',
          input: { n: '20' },
          answer: 'At 20 ms, right on time: the loop ends just then. Any longer, and the timer would be late.',
        },
        {
          title: 'A slow visitor on the server',
          ask: 'One request calculates for 2 seconds. During that time, 50 others come, each needing 1 ms. How long does the first of them wait?',
          work: [
            'There is one thread, and it is busy.',
            'All 50 requests stand in the queue.',
            'When the 2 seconds are over, they are done quickly, one by one.',
          ],
          answer: 'Up to 2 seconds, for work of 1 ms.',
        },
        {
          title: 'Waiting, or calculating?',
          ask: 'Three jobs: read a big file, find all primes up to ten million, ask a server. Which one holds the thread?',
          work: [
            'Reading: with `readFile`, Node has it done elsewhere. The thread is free.',
            'The server: the answer comes over the net. The thread is free.',
            'The primes: your own loop calculates them, line by line.',
          ],
          answer: 'Only the primes. That is the one for portions or a Worker.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Servers', 'The Node guide says: one slow function, and no other visitor gets a turn.'],
        ['Pages that stay awake', 'Work in portions, and a progress bar can move.'],
      ],
      avoid: [
        'The work takes a few milliseconds. Cutting it up only makes it harder to read.',
      ],
    },
    { t: 'breakit', id: 'wait-loop', title: 'Wait for the flag', say: 'It should print done.' },
    {
      t: 'recap',
      mistakes: [
        ['Believing `async` makes a calculation run beside the program.', 'It still holds the thread.', '`async` helps with waiting. For calculating, take portions or a Worker.'],
        ['Using `readFileSync` in a server.', 'During each reading, everybody waits.', '`fs.readFile`, or `fs/promises` with `await`.'],
      ],
      points: [
        'One thread: while you run, nobody else does.',
        'A timer that is ready still has to wait.',
        'Waiting: use the way that calls back.',
        'Calculating: portions or a Worker.',
      ],
    },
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
    {
      t: 'start',
      title: 'Rice and dal on two flames',
      scene: 'Rice needs twenty minutes, dal needs thirty. You put both on at once. Dinner is ready in thirty minutes, not in fifty. You alone can watch both.',
      before: 'Servers such as Apache give each visitor a thread of their own.',
      trouble: 'A thousand visitors mean a thousand threads. Most of them only wait, and each one costs memory.',
      idea: '**Start everything, then wait together.** The waiting happens outside of your thread. Each one **calls back** when it is ready.',
      like: [
        ['food', 'Rice and dal on the stove', 'two jobs started at once'],
        ['bell', 'The timer rings', 'the function you handed over'],
        ['person', 'One cook is enough', 'one thread'],
      ],
      but: 'Only waiting works side by side. If you have to chop for both, you still do one after the other.',
      terms: [
        ['Callback', 'A function that is called when the job is done. In Node, it gets the error first, then the result.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-loop-story-stove', caption: 'Two pots, one cook. Now put the dal on only after the rice.' },
    {
      t: 'reason',
      steps: [
        ['What do you do yourself while the rice cooks?', 'Nothing. The flame does the work. You only have to be there at the end.'],
        ['So why wait with the dal?', 'There is no reason. Put it on at once, and both cook during the same minutes.'],
        ['How long does it take then?', 'As long as the slower one. The other minutes lie underneath and cost nothing.'],
        ['How do you know when one is ready?', 'You don’t stand there and look. You set a timer for each, and it calls you.'],
        ['Which one will ring first?', 'You can’t know from the order in which you put them on. The faster one rings first.'],
        ['What is this called in a program?', 'You start a job and hand over a function to be called at the end: a **callback**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-loop-side', caption: 'Change both times. The longer one decides.' },
    { t: 'syntax', id: 'callbacks', title: 'Call me when you are done' },
    {
      t: 'recipe',
      title: 'How to wait side by side',
      steps: [
        ['Start all jobs, one after the other, without waiting.', 'Starting takes no time. The waiting runs side by side.'],
        ['Give each one a function for its result.', 'It is called at some time, in any order.'],
        ['In it, look at `err` first.', 'If something went wrong, there is no data.'],
        ['Store each result in its own place, and count.', 'The faster one comes first, whatever its number.'],
        ['When all are there, go on.', 'Only then do you know that nothing is missing.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A timer that stops itself',
      goal: 'Three rounds. When does it end?',
      lab: 'interval',
      rows: [
        { do: 'Start: every 5 ms, one round.', now: { n: '0' } },
        { do: 'First round: n is 1.', now: { n: '1' }, out: 'round 1' },
        { do: 'Second round.', now: { n: '2' }, out: 'round 2' },
        { do: 'Third round: n is 3, so the timer is stopped. The function still runs to its end and prints.', now: { n: '3' }, out: 'round 3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Ten and forty',
          ask: 'a takes 10 ms and b takes 40 ms. Both are started at once. When are both done?',
          algo: 'pl-js-loop-side',
          input: { a: '10', b: '40' },
          answer: 'After 40 ms. One after the other would take 50.',
        },
        {
          title: 'Three files, three places',
          ask: 'Files 1, 2 and 3 are read at once and arrive as 3, 1, 2. Each callback does `texts.push(data)`. What happens?',
          work: [
            '`push` puts each one at the end, as they arrive: text 3, 1, 2.',
            'Next time the order may be another one.',
            'Each callback knows its own number: `texts[i] = data`.',
          ],
          answer: 'The wrong order. Store each one in its own place.',
        },
        {
          title: 'When are all of them there?',
          ask: 'Three jobs run. Where do you write “all done”?',
          work: [
            'Behind the three starts? No: there, nothing has arrived yet.',
            'In the last one started? It need not be the last to finish.',
            'In each callback: `done += 1`, then ask `if (done === 3)`.',
          ],
          answer: 'In every callback, after counting. Only the third to arrive says it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Servers with many visitors', 'Node serves many with a few threads, because most of the time is waiting.'],
        ['Loading a page', 'Pictures and data come at the same time.'],
      ],
      avoid: [
        'The jobs need each other: first the user, then the user’s orders. Then one after the other is right.',
        'Heavy calculating. Nothing runs side by side on one thread.',
      ],
    },
    { t: 'breakit', id: 'no-file', title: 'A file that is not there', say: 'It should print no file.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting `clearInterval`.', 'The program never ends.', 'Keep the number, and stop when you are done.'],
        ['Using the result right after the call.', '`undefined`: it is not there yet.', 'Use it inside the callback.'],
      ],
      points: [
        'Start all, then wait: the longest one decides.',
        'Callbacks come in the order in which jobs finish.',
        'Error first: look at `err` before the data.',
        '`setInterval` repeats until you stop it.',
      ],
    },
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
