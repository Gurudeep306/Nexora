import type { Page } from '@/learn/types'

/* Promises: the shared words. The JavaScript is in in/js.ts. */

const settle: Page = {
  id: 'settle',
  title: 'A result that comes later',
  summary: 'A promise is pending first. Then it is fulfilled or rejected, once and for ever.',
  blocks: [
    {
      t: 'start',
      title: 'A number for your dish',
      scene: 'In a food court you order, pay and get a buzzer. You sit down. Later it rings: the dish is ready, or the kitchen says it has run out.',
      before: 'In the old days, each step was a function inside the function before.',
      trouble: 'Three steps later, the code leans far to the right, and every step needs its own check for errors.',
      idea: 'You get an **object for the result** at once: a **promise**. The result comes later, **once**: fulfilled or rejected.',
      like: [
        ['bell', 'The buzzer in your hand', 'the **promise**'],
        ['food', 'Your dish is ready', '`resolve("tea")`'],
        ['cross', 'The kitchen has run out', '`reject(new Error("no"))`'],
      ],
      terms: [
        ['Pending', 'Not decided yet.'],
        ['Fulfilled', 'It went well, and the result is there.'],
        ['Rejected', 'It went wrong, and the error is there.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-prom-story-buzzer', caption: 'The buzzer rings once. What if the kitchen has run out?' },
    {
      t: 'reason',
      steps: [
        ['What do you hold right after you have paid?', 'Not the dish. A thing that will tell you about the dish. That is already worth something: you can sit down with it.'],
        ['What can happen to the buzzer?', 'It is silent, and then it rings: ready, or sorry. There is nothing else.'],
        ['Can it first say “ready” and later “sorry”?', 'No. Once it has rung, the matter is decided. Otherwise you could never start to eat.'],
        ['What if you put it into your bag and look later?', 'You still see that it has rung. You do not have to be there at that very moment.'],
        ['What do you decide before it rings?', 'What you will do then. “If it is ready, I get it. If not, I order something else.”'],
        ['What is this buzzer in JavaScript?', 'A **promise**. `then` says what you do when it is ready, and `catch` what you do when it is not.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-pro-settle', caption: 'Now let yes be the faster one.' },
    { t: 'syntax', id: 'states', title: 'Make one, use one' },
    {
      t: 'recipe',
      title: 'How to make a promise and use it',
      steps: [
        ['Make it: `new Promise((resolve, reject) => …)`.', 'You need this only around old functions with callbacks.'],
        ['Call `resolve(result)` when it went well.', 'Only the first call counts. Later ones change nothing.'],
        ['Call `reject(new Error(…))` when it went wrong.', 'Otherwise whoever waits never hears of it.'],
        ['Say what comes next: `p.then((x) => …)`.', 'It runs when the result is there, never before.'],
        ['Return the value from each `then`.', 'The next `then` gets exactly what you return.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'When does the inside run?',
      goal: 'Three numbers, and one of them is in a promise.',
      lab: 'at-once',
      rows: [
        { do: 'The first line prints.', out: '1' },
        { do: '`new Promise` calls its function immediately, not later.', now: { promise: 'pending' }, out: '2' },
        { do: 'The program goes on. Nobody has decided the promise, so it stays pending.', now: { promise: 'pending' }, out: '3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Yes comes first',
          ask: 'yes comes after 10 ms, no after 30 ms. How does the promise end?',
          algo: 'pl-js-pro-settle',
          input: { a: '10', b: '30' },
          answer: 'Fulfilled, with yes. The no comes too late and changes nothing.',
        },
        {
          title: 'What does the next one get?',
          ask: '`Promise.resolve(3).then((x) => x + 1).then((x) => x * 10)`. What result does it have in the end?',
          work: [
            'It starts fulfilled with 3.',
            'The first `then` returns 4, so its promise holds 4.',
            'The second gets the 4 and returns 40.',
          ],
          answer: '40. Each step gets what the one before returned.',
        },
        {
          title: 'Asked too late?',
          ask: 'The promise was fulfilled an hour ago. Only now somebody writes `p.then(show)`. Is it too late?',
          work: [
            'A promise keeps its result.',
            '`then` sees that it is decided already.',
            '`show` goes into the queue at once, and runs after the present lines.',
          ],
          answer: 'No. `show` still gets the result.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Asking a server', '`fetch(url)` gives a promise for the answer.'],
        ['Files in Node', '`fs/promises` gives one for the text of a file.'],
      ],
      avoid: [
        'Something that happens many times, such as clicks. A promise is decided only once.',
      ],
    },
    { t: 'breakit', id: 'lost-value', title: 'Twice as much', say: 'It should print 42.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading the result from the promise: `p.value`.', '`undefined`.', 'It comes out only through `then` or `await`.'],
        ['Wrapping a promise into `new Promise` again.', 'Longer, and errors get lost on the way.', 'Return the promise you have.'],
      ],
      points: [
        'A promise stands for a result that comes later.',
        'Pending, then fulfilled or rejected, and never again different.',
        'The function in `new Promise` runs at once.',
        '`then` gives a new promise with what you return.',
      ],
    },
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
    {
      t: 'start',
      title: 'Put the kettle on',
      scene: 'You put the kettle on and wait for it to boil. Meanwhile you lay the table. When it whistles, you go on exactly where you stopped: pour the water.',
      before: 'Without `await`, each next step goes into a `then`.',
      trouble: 'Loops and `if` are hard to write that way, and values from earlier steps are out of reach.',
      idea: 'Write the steps **one below the other**. At `await`, this function **steps aside** until the result is there. Others may go on.',
      like: [
        ['cup', 'Wait for the water', '`await boil()`'],
        ['table', 'Lay the table meanwhile', 'the rest of the program'],
        ['bell', 'It whistles: go on right there', 'the next line of the function'],
      ],
      terms: [
        ['async', 'Before a function: it may use `await`, and it always gives back a promise.'],
        ['await', 'Wait here for a promise, and take its result out.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-prom-story-kettle', caption: 'The table is laid meanwhile. Then stand there and stare at the kettle.' },
    {
      t: 'reason',
      steps: [
        ['Which step really needs the hot water?', 'Only pouring. Laying the table does not.'],
        ['What do you do about pouring?', 'You interrupt it. “As soon as it whistles, I go on here.” You remember exactly where you were.'],
        ['And the rest of the kitchen?', 'It goes on. The kettle holds up one task, not the whole flat.'],
        ['Why not write “when it whistles, then do this, and when that is done, then …”?', 'It works, but the story leans further to the right each time. You lose the thread.'],
        ['How would you tell it to a child?', '“Put the kettle on. Wait until it boils. Pour.” Three lines, one below the other, and everybody understands them.'],
        ['How does a function say “wait here, but let others go on”?', 'With **`await`**. And **`async`** in front of the function tells everybody that it may do so.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-pro-await', caption: 'Then type await make(). The tea comes in time.' },
    { t: 'syntax', id: 'async', title: 'async and await' },
    {
      t: 'recipe',
      title: 'How to write it',
      steps: [
        ['Put `async` in front of the function.', 'Only then is `await` allowed in it.'],
        ['Write `await` before each call that gives a promise.', 'Without it, you hold the promise and not the result.'],
        ['Go on as usual with the value.', '`if`, `for…of` and `return` work as always.'],
        ['Whoever calls your function must wait, too.', 'It gives back a promise, whatever you return.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'What does the caller get?',
      goal: 'The function returns 7.',
      lab: 'seven',
      rows: [
        { do: '`seven` is async. Calling it runs its body at once.' },
        { do: '`return 7` fulfils the promise of the call.', now: { 'the call': 'Promise { 7 }' } },
        { do: 'Nobody has waited, so the promise itself is printed.', now: { 'the call': 'Promise { 7 }' }, out: 'Promise { 7 }' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Now with await',
          ask: 'In main stands `await make()` now. Which line is last?',
          algo: 'pl-js-pro-await',
          input: { how: 'await make()' },
          answer: 'The one of main that needs the tea. main steps aside until the tea is there, and then goes on.',
        },
        {
          title: 'Three cups, one after the other',
          ask: '`boil()` takes 2 seconds. A loop runs three times, with `await boil()` in it. How long does it take?',
          work: [
            'First round: 2 seconds, and only then does the loop go on.',
            'Second round: 4. Third round: 6.',
            'They do not need each other, so the waiting is wasted.',
          ],
          answer: '6 seconds. Started together, it would take 2.',
        },
        {
          title: 'The forgotten await',
          ask: '`const user = load(); print(user.name)`. `load` is async and gives `{ name: "Ila" }`. What is printed?',
          work: [
            '`load()` gives back a promise, not the user.',
            'A promise has no field `name`.',
            'Reading a field that is not there is no error.',
          ],
          answer: '`undefined`. With `await load()` it is Ila.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Steps that need each other', 'First load the user, then the orders of this user.'],
        ['One after the other in a loop', '`for (const name of names) { await load(name); }`'],
      ],
      avoid: [
        'The steps do not need each other. Waiting for each in turn takes longer: start them together.',
      ],
    },
    { t: 'breakit', id: 'open', title: 'The shop is closed', say: 'It should print closed.' },
    {
      t: 'recap',
      mistakes: [
        ['Using `await` in a normal function.', 'A SyntaxError.', 'Write `async` in front of the function.'],
        ['Using `await` inside `forEach`.', 'The program does not wait for it.', 'Take a `for…of` loop.'],
      ],
      points: [
        '`async` gives back a promise, always.',
        '`await` pauses this function only.',
        'The value comes out of `await`, not the promise.',
        'If it was rejected, `await` throws the error.',
      ],
    },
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
    {
      t: 'start',
      title: 'The parcel comes back',
      scene: 'A parcel cannot be delivered. It travels back past every station until somebody accepts it. If nobody does, it lands at the head office, and there is trouble.',
      before: 'With callbacks, each step had to check for an error by itself.',
      trouble: 'One check forgotten, and the mistake disappears without a word.',
      idea: 'A rejected promise **skips every step** up to the **next one that catches**. One catch at the end is enough for all.',
      like: [
        ['parcel', 'The parcel that comes back', 'the error'],
        ['skip', 'Stations it only passes', 'each `then` in between'],
        ['inbox', 'Somebody accepts it', '`catch`'],
      ],
      terms: [
        ['To throw', 'To report an error and leave the function.'],
        ['To catch', 'To take the error and decide what happens now.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-prom-story-parcel', caption: 'Back it goes, past everybody. What if nobody accepts it?' },
    {
      t: 'reason',
      steps: [
        ['Who notices that something is wrong?', 'The one at the door. But that person often cannot do anything about it.'],
        ['Who can do something?', 'Somebody further back: the shop can send another one. So the news must get there.'],
        ['Must each station in between deal with it?', 'No. They let it pass. That keeps their work simple: they know only good parcels.'],
        ['What happens after somebody has accepted it?', 'It is settled. From there on, all goes its usual way again, perhaps with something in its place.'],
        ['And if nobody accepts it?', 'It arrives at the very top, and there it makes a noise. That is good: a mistake nobody hears of is worse.'],
        ['What are the words for it?', 'The error is **thrown**, it passes each `then`, and **`catch`** accepts it.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-pro-chain', caption: 'Then try 5, and 12.' },
    { t: 'syntax', id: 'catching', title: 'Two ways to catch' },
    {
      t: 'recipe',
      title: 'How to deal with errors',
      steps: [
        ['Put the steps that may fail into `try`.', 'Everything in there leads to the same `catch`.'],
        ['Write `await` before each promise in it.', 'Otherwise the error comes when `try` is already over.'],
        ['In `catch`, do something real: a reserve, a message, another try.', 'An empty one hides the mistake from you.'],
        ['Can’t you do anything here? Throw it on.', 'Somebody further up may know what to do.'],
        ['Clean up in `finally`.', 'It runs in both cases.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'From wrong to right again',
      goal: 'An error, a reserve value, and then a sum.',
      lab: 'recover',
      rows: [
        { do: 'The promise is rejected with an error.', now: { state: 'rejected: no' } },
        { do: '`catch` takes the error and gives back 5. All is well again.', now: { state: 'fulfilled: 5' } },
        { do: 'The next `then` adds 1.', now: { state: 'fulfilled: 6' } },
        { do: 'The last one prints.', now: { state: 'fulfilled: 6' }, out: '6' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'With a 5',
          ask: 'Now n is 5. Look which steps are skipped, and where it goes on.',
          algo: 'pl-js-pro-chain',
          input: { n: '5' },
          answer: 'The error passes the `then` behind it and lands in `catch`. What comes after the `catch` runs as usual.',
        },
        {
          title: 'Where does the reserve belong?',
          ask: '`load().then(show).catch(() => [])`, or `load().catch(() => []).then(show)`? `show` should get a list in any case.',
          work: [
            'First way: if `load` fails, `show` is skipped. Only then comes the empty list.',
            'Nobody uses the list any more.',
            'Second way: `catch` puts `[]` in its place, and `show` goes on with it.',
          ],
          answer: 'The second. A `catch` helps those that stand after it.',
        },
        {
          title: 'Try without await',
          ask: '`try { save(); } catch { print("failed") }`. `save` is async and is rejected. Is “failed” printed?',
          work: [
            '`save()` gives back a promise at once. Nothing has failed up to here.',
            'The `try` is over.',
            'Later the promise is rejected, and nobody is there to catch.',
          ],
          answer: 'No. Node ends the program with an error. Write `await save()`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Anything over a network', 'The line may be down. Try again, or say so.'],
        ['A reserve value', '`load().catch(() => [])`: with no answer, go on with an empty list.'],
      ],
      avoid: [
        'You would only hide the error. Let it through, so that somebody sees it.',
      ],
    },
    { t: 'breakit', id: 'escaped', title: 'It got past the catch', say: 'It should print caught.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking `fetch` is rejected for a page that does not exist.', 'It is fulfilled, with status 404.', 'Look at `response.ok` as well.'],
        ['Leaving a rejected promise without a `catch`.', 'Node ends the program with an error.', 'Wait for every promise you start, or catch its error.'],
      ],
      points: [
        'An error skips each `then` up to the next `catch`.',
        'After a `catch`, things go on normally.',
        '`try` sees only what you `await`.',
        '`finally` runs in both cases.',
      ],
    },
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
    {
      t: 'start',
      title: 'Meet at the cinema',
      scene: 'Four friends come from four places. All set out at the same time. The film starts when the last one is there, not after four journeys one by one.',
      before: 'With one `await` below the other, the second starts only when the first is done.',
      trouble: 'Four jobs of one second take four seconds, though each of them only waits.',
      idea: '**Start all, collect the promises in a list**, and wait for the list. Which method you take says **what counts as done**.',
      like: [
        ['people', 'All must be there', '`Promise.all`'],
        ['checklist', 'Note who came and who did not', '`Promise.allSettled`'],
        ['flag', 'The first one there is enough', '`Promise.any`'],
      ],
      terms: [
        ['Settled', 'Decided: fulfilled or rejected.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-prom-story-film', caption: 'Four ways of different length. When does the film begin?' },
    {
      t: 'reason',
      steps: [
        ['Would you ask the second friend to set out only when the first has arrived?', 'No. The journeys have nothing to do with each other. All leave now.'],
        ['How long do you wait then?', 'As long as the longest way. All the others arrive during it.'],
        ['Is that always when it should begin?', 'It depends on what you want. For a film together, all must be there. To get a table, one is enough.'],
        ['And if somebody does not come at all?', 'Again it depends. Cancel the evening, or note who is missing and begin with the others.'],
        ['So what must I decide in a program?', 'Not how to wait, but **what counts as done**. For each answer there is a method.'],
        ['Which ones?', 'All of them: **`all`**. Note each one: **`allSettled`**. The first good one: **`any`**. The first of any kind: **`race`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-pro-together', caption: 'Let b fail, and try all three.' },
    { t: 'syntax', id: 'four', title: 'Four ways to wait' },
    {
      t: 'recipe',
      title: 'How to wait for many',
      steps: [
        ['Start all of them: `const ps = names.map(load)`.', 'Now they run side by side.'],
        ['Do you need every single one? `Promise.all(ps)`.', 'At the first error, it is rejected at once.'],
        ['May some fail? `Promise.allSettled(ps)`.', 'It says for each one how it ended.'],
        ['Is one enough? `Promise.any(ps)`.', 'It takes the first success and passes over errors.'],
        ['Take the results by their place.', 'They stand in the order of the list, not of the arrival.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A number among promises',
      goal: 'May a normal value be in the list?',
      lab: 'mixed',
      rows: [
        { do: 'The list holds 1 and a promise that already has its 2.' },
        { do: '`Promise.all` treats 1 like a promise that is fulfilled.', now: { results: '[1, …]' } },
        { do: 'It takes the 2 out of the other one.', now: { results: '[1, 2]' } },
        { do: '`then` gets the list of results.', now: { results: '[1, 2]' }, out: '[ 1, 2 ]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'b fails, and one is enough',
          ask: 'b fails after 20 ms, a succeeds after 40. The method is `any`. What happens?',
          algo: 'pl-js-pro-together',
          input: { how: 'any', a: '40', b: '20', ok: 'false' },
          answer: '`any` passes over the failure and takes a, after 40 ms.',
        },
        {
          title: 'Who stands where?',
          ask: '`Promise.all([slow(), fast()])`. `slow` takes 3 seconds and gives `"s"`, `fast` takes 1 and gives `"f"`. What is the result?',
          work: [
            'Both are started at once.',
            '`fast` is there after 1 second and is put in place 2.',
            '`slow` is there after 3 seconds and is put in place 1.',
          ],
          answer: '`["s", "f"]`, after 3 seconds. The place counts, not the speed.',
        },
        {
          title: 'Ten requests, one fails',
          ask: 'A page loads ten small pictures with `Promise.all`. One server is down. What does the visitor see?',
          work: [
            'The first error rejects the whole of `all`.',
            'Nine good pictures are lost for you, although they arrive.',
            '`allSettled` says for each one: fulfilled or rejected.',
          ],
          answer: 'None at all. With `allSettled`, you show nine and one grey box.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Loading a page', 'User, news and pictures at once: it takes as long as the slowest.'],
        ['A limit on time', '`Promise.race` between the job and a timer.'],
      ],
      avoid: [
        'Thousands of jobs at once. The server or your memory gives in: take them in groups.',
        'One job needs the result of another. Then one after the other.',
      ],
    },
    { t: 'breakit', id: 'map-async', title: 'Double them all', say: 'It should print [ 2, 4 ].' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `await` for each call inside the list.', '`[await a(), await b()]` runs one after the other.', 'Leave `await` out in the list: `await Promise.all([a(), b()])`.'],
        ['Thinking `Promise.all` stops the others after an error.', 'They run on. You only do not get their results.', 'Take `allSettled` if you need them.'],
      ],
      points: [
        'Start all first, then wait once.',
        '`all`: every one, or the first error.',
        '`allSettled`: how each one ended.',
        '`any`: the first success. `race`: the first to be decided.',
      ],
    },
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
