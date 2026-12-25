import type { Page } from '@/learn/types'

/* async, threads and processes: the shared words. The Python is in in/python.ts. */

const loop: Page = {
  id: 'await',
  title: 'await: go on while I wait',
  summary: 'One worker, many tasks, and nobody stands around.',
  blocks: [
    {
      t: 'start',
      title: 'Don’t stand next to the kettle',
      scene: 'Tea takes three minutes, toast one. You don’t stand and watch the kettle. You switch it on, make the toast, and come back when it whistles.',
      before: 'In a normal program, each line waits until the one before is finished.',
      trouble: 'While it waits for a server, it does nothing at all. A hundred pages take a hundred waits, one after the other.',
      idea: 'At `await`, a job steps aside while it waits. The **event loop** gives the turn to another job that is ready.',
      like: [
        ['person', 'The one cook', 'the **event loop**'],
        ['food', 'Tea and toast', 'the **tasks**'],
        ['timer', '“Call me when it’s ready”', '`await`'],
      ],
      terms: [
        ['Coroutine', 'What you get when you call an `async def`. It hasn’t run yet.'],
        ['Event loop', 'It knows all the jobs and lets one run at a time.'],
        ['Task', 'A coroutine that the loop has started.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-asy-story-kitchen', caption: 'Give both 2 minutes. How long does it take?' },
    {
      t: 'reason',
      steps: [
        ['What does my program do while it waits for a server?', 'Nothing. The waiting happens elsewhere, and the program just stands there.'],
        ['Could it do something else in that time?', 'Yes, if it knew that it is waiting, and what else there is to do.'],
        ['Who tells it that it is waiting?', 'I do. I mark the places in the code where a wait begins.'],
        ['And who knows what else there is to do?', 'Someone who has the list of all jobs, and gives the turn to one that is ready. That is the **event loop**.'],
        ['Does anything happen at the same moment, then?', 'No, there is one cook. Only the waiting overlaps, never the work.'],
        ['How do I mark such a place?', 'With **`await`**, inside a function that begins with `async def`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-asy-loop', caption: 'Like in a kitchen: the kettle does not need you.' },
    { t: 'syntax', id: 'async', title: 'Two words' },
    {
      t: 'recipe',
      title: 'How to write one, and why',
      steps: [
        ['Write `async def` for each job that waits.', 'Only in there may `await` stand.'],
        ['Put `await` in front of everything that waits, if it is made for async.', 'Here the others get their turn.'],
        ['Start several together with `asyncio.gather`.', 'One after the other would save nothing.'],
        ['Begin with `asyncio.run(main())`, once.', 'It starts the loop and ends it.'],
      ],
    },
    {
      t: 'lab',
      id: 'in-turn',
      title: 'Taking turns',
      ask: {
        q: 'sleep(0) waits no time, but it is an await. What is printed?',
        options: ['a1 b1 a2 b2', 'a1 a2 b1 b2', 'a1 b1 b2 a2'],
        miss: ['', 'At each await, the turn goes to the other one.', 'a has waited longer, so it is next.'],
        answer: 0,
        why: 'After a1 comes an await: a steps aside, and b has its turn.',
      },
    },
    {
      t: 'worked',
      title: 'Other times',
      goal: 'Tea takes 2 now, and toast takes 4. Who is ready first?',
      algo: 'pl-py-asy-loop',
      input: { a: '2', b: '4' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Chess against twenty',
          ask: 'A master plays twenty people. A move takes 5 seconds, and each opponent thinks for a minute. How does one play them all?',
          work: ['Sitting with one person means waiting a minute each time.', 'The master moves, goes to the next board, and comes back later.', 'Twenty moves take 100 seconds in all.'],
          answer: 'Like the event loop: go on where a move is ready.',
        },
        {
          title: 'No `await` in it',
          ask: 'A job adds up ten million numbers, inside an `async def`, without any `await`. What do the others do?',
          work: ['The turn changes only at an `await`.', 'There is none, so the job keeps it to the end.'],
          answer: 'They all wait. Async helps with waiting, not with calculating.',
        },
        {
          title: 'The long one first',
          ask: 'Tea takes 5 seconds, toast 4. How long is it?',
          algo: 'pl-py-asy-loop',
          input: { a: '5', b: '4' },
          answer: '5 seconds, not 9. The toast is waited for while the tea is, too.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Web servers', 'Thousands of visitors, and most of the time each request waits.'],
        ['Chats and live scores', 'Many open connections on which seldom something happens.'],
        ['Fetching many pages', 'All the waits run at the same time.'],
      ],
      avoid: [
        'The program calculates and hardly waits. Async makes nothing faster there.',
        'A short script with one request. The normal way is easier.',
      ],
    },
    { t: 'breakit', id: 'no-await', title: 'Where is the tea?', say: 'It should print tea.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `await` in a normal function.', '`SyntaxError: \'await\' outside async function`', 'Make it an `async def`.'],
        ['Calling `asyncio.run` inside an async function.', '`RuntimeError: asyncio.run() cannot be called from a running event loop`', 'Use `await` there.'],
      ],
      points: [
        'One worker, many jobs, and one runs at a time.',
        'The turn changes only at an `await`.',
        'Without `await`, a coroutine doesn’t run.',
      ],
    },
    { t: 'arrange', id: 'steps', title: 'First async program', goal: 'Get a price, wait for it, and print it with 50 more: 300.' },
    {
      t: 'make',
      id: 'finish',
      title: 'Who is ready first?',
      task: 'Each word on the line is `name:n`, a job that waits n times 50 ms. Start **all at once**. Each prints its name when it is ready, and at the end comes `all done`.',
      tests: [
        { input: 'tea:3 toast:1 egg:5\n', output: 'toast\ntea\negg\nall done\n' },
        { input: 'a:4 b:2\n', output: 'b\na\nall done\n' },
      ],
      hints: ['`async def job(name, n):` with `await asyncio.sleep(n * 0.05)`.', '`asyncio.gather(*jobs)` starts them all and waits for all.', 'gather itself needs an await in front.'],
      slips: [
        { id: 'one-by-one', out: ['tea\ntoast\negg\nall done\n', 'a\nb\nall done\n'], say: 'They come in the order of the line: each one waits for the one before. Start them together.' },
        { id: 'too-early', out: ['all done\ntoast\ntea\negg\n', 'all done\nb\na\n'], say: 'all done comes before the jobs are. Wait for all of them first.' },
      ],
    },
    { t: 'check', ids: ['as-aw-what', 'as-aw-block', 'as-aw-where'] },
    {
      t: 'deeper',
      title: 'A coroutine is a paused function',
      blocks: [
        {
          t: 'md',
          md: `Calling an \`async def\` runs nothing. It gives a **coroutine**, a cousin of the generator: it sleeps at each await as a generator does at yield. The event loop is what wakes it up again.

A task is only paused at an \`await\`. Between two awaits, nobody comes in between. That is simpler than with threads. But if one of them calculates for two seconds, or calls \`time.sleep\`, **everything** stands still for two seconds.

Async spreads: whoever wants to await must itself be async. So decide early, and only if the program waits a lot.

Read more: [A Conceptual Overview of asyncio](https://docs.python.org/3/howto/a-conceptual-overview-of-asyncio.html), [Coroutines and Tasks](https://docs.python.org/3/library/asyncio-task.html). Ramalho, *Fluent Python*, chapter 21. Slatkin, *Effective Python*, the chapter on concurrency.`,
        },
      ],
    },
  ],
}

const gather: Page = {
  id: 'together',
  title: 'Many waits at the same time',
  summary: 'A hundred downloads in the time of the slowest.',
  blocks: [
    {
      t: 'start',
      title: 'Three washing machines',
      scene: 'Three loads of washing, an hour each. In one machine that takes three hours. With three machines side by side, it takes one.',
      before: 'You await one download, then the next one.',
      trouble: 'Each waits for the one before. A hundred pages of one second take a hundred seconds.',
      idea: '`gather` starts all the waits **together**. The whole takes as long as the slowest one, not as long as all of them added up.',
      like: [
        ['repeat', 'One machine, load after load', '`await` in a row'],
        ['grid', 'Three machines side by side', '`gather`'],
        ['door', 'Only five may use the laundry at a time', '`Semaphore(5)`'],
      ],
      terms: [
        ['Gather', 'Starts several, waits for all, and gives a list of the results.'],
        ['Semaphore', 'A gate that lets a fixed number through at the same time.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-asy-story-laundry', caption: 'Make one load much longer than the others.' },
    {
      t: 'reason',
      steps: [
        ['I have three downloads, and use `await` for each. Why is it still slow?', '`await` means: wait here until this one is there. The second isn’t even asked for yet.'],
        ['What should happen first?', 'All three should be **started**. The waiting comes afterwards.'],
        ['When is everything there?', 'When the slowest one is. The others are ready by then.'],
        ['So how long does it take?', 'As long as the longest, not all of them added up.'],
        ['Could I start ten thousand at once?', 'The server on the other side may not like that. Let in only a few at a time.'],
        ['What are the words?', '**`gather`** starts them together and waits for all. A **`Semaphore`** lets in only so many.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-asy-gather', caption: 'A cell is a second. Compare the two pictures.' },
    { t: 'syntax', id: 'gather', title: 'Start, limit, give up' },
    {
      t: 'recipe',
      title: 'How to wait for many, and why',
      steps: [
        ['Write the job for one: `async def load(name)`.', 'It knows nothing about the others.'],
        ['Make the calls without awaiting them: `[load(x) for x in names]`.', 'They are ready, but haven’t started.'],
        ['`await asyncio.gather(*jobs)`.', 'It starts all and collects the results in your order.'],
        ['Are there many? Put a `Semaphore` around the wait.', 'A server may shut out someone who asks for a thousand things at once.'],
      ],
    },
    {
      t: 'lab',
      id: 'results-order',
      title: 'In which order?',
      ask: {
        q: 'b is ready long before a. What is printed?',
        options: ["['a', 'b']", "['b', 'a']", "['b']"],
        miss: ['', 'gather keeps the order you gave.', 'It waits for all.'],
        answer: 0,
        why: 'The results stand in the order of the calls, whoever is ready first.',
      },
    },
    {
      t: 'worked',
      title: 'Other waits',
      goal: '2, 1 and 2 seconds. How long in a row, how long together?',
      algo: 'pl-py-asy-gather',
      input: { d: '2 1 2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three questions',
          ask: 'Your page needs the weather (2 s), the news (3 s) and the score (1 s). How long does the reader wait?',
          work: ['In a row: 2 + 3 + 1 = 6 s.', 'Together: the longest is the news, 3 s.'],
          answer: '3 seconds with `gather`.',
        },
        {
          title: 'One needs the other',
          ask: 'First you get the user’s id (1 s), and with it the orders (2 s) and the messages (2 s). What can go together?',
          work: ['Orders and messages both need the id. So that comes first: 1 s.', 'Those two don’t need each other: together, 2 s.'],
          answer: '3 seconds. What depends on something has to wait for it.',
        },
        {
          title: 'All the same',
          ask: 'Three times 1 second. In a row, and together?',
          algo: 'pl-py-asy-gather',
          input: { d: '1 1 1' },
          answer: '3 s and 1 s. With equal waits you gain the most.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['One page from many sources', 'Weather, news and messages are fetched at once.'],
        ['Checking many addresses', 'Which of these links still work?'],
        ['A time limit', '`asyncio.timeout(3)` gives up when it takes too long.'],
      ],
      avoid: [
        'The second needs the result of the first. Then they must go in a row.',
        'The jobs calculate. Then nothing overlaps.',
      ],
    },
    { t: 'breakit', id: 'still-slow', title: 'Two at a time?', say: 'It should print together. Both wait 0.2 s.' },
    {
      t: 'recap',
      mistakes: [
        ['Handing over the list itself: `gather(jobs)`.', 'A `TypeError`', 'With a star: `gather(*jobs)`.'],
        ['Expecting the results in the order they get ready.', 'They come in the order of the calls.', 'To take each as soon as it is there: `asyncio.as_completed`.'],
      ],
      points: [
        'In a row the waits add up; together, the slowest counts.',
        'The results keep the order of the calls.',
        'A semaphore limits how many run at once.',
      ],
    },
    {
      t: 'make',
      id: 'limited',
      title: 'Not more than so many',
      task: 'The first line is the **limit**, the second how many jobs there are. Run them all, but never more than limit at the same time. The program prints the most that ran at once, and the sum of the results.',
      tests: [
        { input: '3\n10\n', output: '3 45\n' },
        { input: '5\n2\n', output: '2 1\n' },
      ],
      hints: ['`gate = asyncio.Semaphore(limit)` lets that many through.', '`async with gate:` around the await of the job.', 'Start all of them with gather. The gate does the rest.'],
      slips: [
        { id: 'no-gate', out: ['10 45\n', '2 1\n'], say: 'All ran at the same time. A server would shut you out for that. Put a gate in front.' },
        { id: 'one-only', out: ['1 45\n', '1 1\n'], say: 'Only one at a time. If you await in a loop, each one waits for the one before.' },
      ],
    },
    { t: 'check', ids: ['as-ga-time', 'as-ga-start', 'as-ga-fail'] },
    {
      t: 'deeper',
      title: 'TaskGroup: nobody gets lost',
      blocks: [
        {
          t: 'md',
          md: `\`\`\`python
async with asyncio.TaskGroup() as tg:
    a = tg.create_task(load("a"))
    b = tg.create_task(load("b"))
print(a.result(), b.result())
\`\`\`

The block ends when all are done. If one fails, the others are cancelled, and you get the error. With plain gather, the others go on in the background. For new code, take the TaskGroup (Python 3.11).

Keep a name for what \`create_task\` gives you. The loop holds it only weakly, and a forgotten task may vanish halfway.

For real downloads you need a library that can await: \`httpx\` or \`aiohttp\`. \`requests\` blocks.

Read more: [Task Groups](https://docs.python.org/3/library/asyncio-task.html#task-groups), [Semaphore](https://docs.python.org/3/library/asyncio-sync.html#asyncio.Semaphore). Ramalho, *Fluent Python*, chapter 21. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

const threads: Page = {
  id: 'threads',
  title: 'Threads get in the way',
  summary: 'The computer switches whenever it likes.',
  blocks: [
    {
      t: 'start',
      title: 'Two people, one notebook',
      scene: 'Two sellers share one notebook with the number of seats left. Both read “5”. Both sell one, and both write “4”. Two are sold, and only one is missing.',
      before: 'You let both threads read and write as they like.',
      trouble: 'In most runs it goes well. Once in a while a number is lost, and you can’t repeat it.',
      idea: '**Threads** run at the same time and share everything. A **lock** makes sure that only one at a time reads and writes.',
      like: [
        ['people', 'The two sellers', 'two **threads**'],
        ['note', 'The shared notebook', 'the variable `n`'],
        ['key', 'One key for the desk drawer; whoever has it may write', 'the **lock**'],
      ],
      terms: [
        ['Thread', 'A second path through the same program, with the same data.'],
        ['Race', 'The result depends on who happens to be first.'],
        ['Lock', 'Only one thread can hold it. The others wait.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-asy-story-sellers', caption: 'Now with a key. Who has to wait, and for how long?' },
    {
      t: 'reason',
      steps: [
        ['What is new with threads?', 'They change at **any** moment, not only where I allow it. Also between looking and writing.'],
        ['When is that dangerous?', 'When two of them use the same thing, and at least one changes it.'],
        ['What exactly goes wrong?', 'One looks, and before it writes, the other changes the number. Then the first writes something that is out of date.'],
        ['Why do I hardly ever see it?', 'The change has to come in just that short moment. In a test it goes well, and in the evening rush it doesn’t.'],
        ['What has to be prevented?', 'That someone comes in between looking and writing. The two steps must be like one.'],
        ['How?', 'With a **lock**. Who has it may look and write. The others wait for a moment.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-asy-race', caption: 'Play it with a lock as well: write yes.' },
    { t: 'syntax', id: 'threads', title: 'A pool, and a lock' },
    {
      t: 'recipe',
      title: 'How to share safely, and why',
      steps: [
        ['Look for what several threads **change**.', 'Only reading does no harm.'],
        ['Find the steps that belong together: look, then take.', 'Between them, nobody may come in.'],
        ['Put them into one `with lock:`.', 'It is given back even after an error.'],
        ['Keep that block short.', 'The others are waiting.'],
      ],
    },
    {
      t: 'lab',
      id: 'map',
      title: 'A pool of threads',
      ask: {
        q: 'The first job takes longest. What is printed?',
        options: ['[3, 1, 2]', '[1, 2, 3]', 'Another order each time'],
        miss: ['', 'map keeps the order of the inputs.', 'They finish in any order, but map sorts it out.'],
        answer: 0,
        why: 'pool.map gives the results in the order of the inputs.',
      },
    },
    {
      t: 'worked',
      title: 'Now with a lock',
      goal: 'n is 7, and both threads add 1. What waits, and what comes out?',
      algo: 'pl-py-asy-race',
      input: { n: '7', l: 'yes' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The last piece of cake',
          ask: '`if cakes > 0: cakes = cakes − 1`. There is one cake, and two threads. Can both get it?',
          work: ['Thread 1 asks: 1 is more than 0.', 'Before it takes the cake, thread 2 asks as well: still 1.', 'Both take one.'],
          answer: 'Yes. The question and the taking belong in one `with lock:`.',
        },
        {
          title: 'Too much in the lock',
          ask: 'In the block with the lock, a thread also downloads a file, for 5 seconds. What do the others notice?',
          work: ['They need the lock as well, only for a moment.', 'It is held for all of the 5 seconds.'],
          answer: 'Everyone waits 5 seconds. Download first, and take the lock only to write.',
        },
        {
          title: 'One seat, no lock',
          ask: 'n is 0, and both add 1 without a lock. What comes out?',
          algo: 'pl-py-asy-race',
          input: { n: '0', l: 'no' },
          answer: '1, though 1 was added twice.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Libraries that can’t `await`', 'A pool of threads fetches several pages at once.'],
        ['A window that stays alive', 'The long job runs in another thread.'],
        ['Web servers', 'Many answer each request in a thread of its own.'],
      ],
      avoid: [
        'Heavy calculating. Threads don’t make that faster in the usual Python.',
        'Thousands of waits. asyncio needs less memory for each.',
      ],
    },
    { t: 'breakit', id: 'lost-steps', title: 'Two boxes sold', say: 'It should print 8.' },
    {
      t: 'recap',
      mistakes: [
        ['Making a new lock in each call: `with Lock():`.', 'It protects nothing.', 'All threads must use the same one.'],
        ['Calling `Thread(target=add())` with brackets.', 'add runs at once, in the main thread.', '`target=add`, without brackets.'],
      ],
      points: [
        'Reading, calculating and writing are three steps.',
        'A lock makes them one, if everyone uses it.',
        '“It has always worked” proves nothing about a race.',
      ],
    },
    { t: 'arrange', id: 'locked', title: 'Safe adding', goal: 'Four threads add 1000 each, with a lock. It prints 4000.' },
    {
      t: 'make',
      id: 'bank',
      title: 'Seats that are sold only once',
      task: 'Many threads want to book. `book()` must sell **at most** as many seats as there are, and each success counts. The wait between looking and taking is there on purpose: make the two steps **one**.',
      tests: [
        { input: '3 8\n', output: 'sold 3 left 0\n' },
        { input: '5 2\n', output: 'sold 2 left 3\n' },
      ],
      hints: ['One lock for all threads: `lock = threading.Lock()`.', 'Looking and taking belong together, inside the same `with lock:`.', 'A lock only around the taking comes too late.'],
      slips: [
        { id: 'no-lock', out: ['sold 8 left -5\n', 'sold 2 left 3\n'], say: 'More sold than there are! All looked before the first one took a seat.' },
        { id: 'late', out: ['sold 0 left 3\n', 'sold 0 left 5\n'], say: 'Nobody gets a seat. After looking, the seat has to be taken as well.' },
      ],
    },
    { t: 'check', ids: ['as-th-steps', 'as-th-lock', 'as-th-dead'] },
    {
      t: 'deeper',
      title: 'Better than locks: a queue',
      blocks: [
        {
          t: 'md',
          md: `The surest way is to share nothing. Threads that only take from a \`queue.Queue\` and put into another need no lock: the queue has one inside.

If you need two locks, take them always in the **same order**. Otherwise each may hold one and wait for the other, for ever: a deadlock.

Does \`n += 1\` really go wrong in today's Python? Between two threads it can. How often depends on the version, and on what stands in between. "It has always worked" proves nothing here.

Read more: [threading](https://docs.python.org/3/library/threading.html), [queue](https://docs.python.org/3/library/queue.html). Slatkin, *Effective Python*, "Use Lock to Prevent Data Races in Threads". Beazley and Jones, *Python Cookbook*, recipes 12.3 to 12.5.`,
        },
      ],
    },
  ],
}

const gil: Page = {
  id: 'cores',
  title: 'Which one for what?',
  summary: 'Waiting or calculating: that is the question.',
  plainWords: ['key'],
  blocks: [
    {
      t: 'start',
      title: 'Waiting or working?',
      scene: 'A second worker helps if there is much to do. But if the only machine needs a key, and there is one key, they take turns.',
      before: 'You start eight threads for a long calculation and expect it to be eight times as fast.',
      trouble: 'It takes just as long as before, because only one of them calculates at any moment.',
      idea: 'In the usual Python there is one key, the **GIL**: only one thread calculates at a time. While **waiting**, a thread gives it away.',
      like: [
        ['people', 'Two workers in one workshop', 'two **threads**'],
        ['key', 'The one key', 'the **GIL**'],
        ['house', 'A second workshop with its own key', 'a second **process**'],
      ],
      terms: [
        ['GIL', 'Global interpreter lock: the key a thread needs to run Python code.'],
        ['Process', 'A program running on its own, with its own memory and its own GIL.'],
        ['Core', 'A part of the processor. Each can calculate by itself.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-asy-story-workshop', caption: 'Then choose “drying”. Why does it help now?' },
    {
      t: 'reason',
      steps: [
        ['My program is slow. What is the first question?', 'Does it **wait** or does it **work**? The two need different help.'],
        ['It waits for the network. What helps?', 'More waits side by side: asyncio, or threads. Nobody needs the saw for that.'],
        ['It calculates all the time. Do more threads help?', 'No. In the usual Python, only the thread that holds the one key can calculate.'],
        ['Why is there only one key?', 'It protects Python’s own bookkeeping, such as the counting of names. That made the rest of Python simple and quick.'],
        ['How do I get a second key?', 'With a second workshop: a **process**. It has its own Python, and its own memory.'],
        ['What does that cost?', 'Whatever one needs from the other has to be packed and sent. So give each a few **large** jobs.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-asy-gil', caption: 'Write waiting, and look at the seconds again.' },
    { t: 'syntax', id: 'pools', title: 'One word makes the difference' },
    {
      t: 'recipe',
      title: 'How to choose, and why',
      steps: [
        ['Measure: does the program wait or calculate?', 'That decides everything else.'],
        ['It waits: asyncio, or threads.', 'While waiting, nobody needs the key.'],
        ['It calculates: processes, one per core.', 'Each has a key of its own.'],
        ['Give each process a few large pieces of work.', 'Sending data to it costs time.'],
      ],
    },
    {
      t: 'lab',
      id: 'waits-overlap',
      title: 'Four threads that sleep',
      ask: {
        q: 'Four threads wait 0.2 s each. Which is true?',
        options: ['under half a second: True', 'under half a second: False'],
        miss: ['', 'While it sleeps, a thread gives the key away.'],
        answer: 0,
        why: 'All four wait at the same time, so it takes about 0.2 s.',
      },
    },
    {
      t: 'worked',
      title: 'Two threads that wait',
      goal: 'The work is waiting now. How many seconds do both need?',
      algo: 'pl-py-asy-gil',
      input: { w: 'waiting' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What would you take?',
          ask: 'Three programs: one fetches 500 pages, one makes 200 photos smaller, one reads a small file.',
          work: ['500 pages: mostly waiting. asyncio, or threads.', '200 photos: hard calculating. Processes, one per core.', 'A small file: it is ready at once.'],
          answer: 'The last one needs nothing at all. Measure before you make it complicated.',
        },
        {
          title: 'Many tiny jobs',
          ask: 'You hand a million small additions to 4 processes, one by one. It gets slower. Why?',
          work: ['Each addition is packed, sent, worked out, packed, and sent back.', 'The sending takes far longer than the adding.'],
          answer: 'The jobs are too small. Send four large parts in place of a million small ones.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Many pictures to make smaller', 'Each process takes some of them.'],
        ['Fetching and then calculating', 'First asyncio, then processes for the results.'],
        ['Large tables of numbers', 'NumPy does its long sums outside the GIL.'],
      ],
      avoid: [
        'The work takes less than a second. Starting processes would take longer.',
        'You haven’t tried a better algorithm yet. That often gains more.',
      ],
    },
    { t: 'breakit', id: 'blocks-all', title: 'The clock stands still', say: 'It should print tick tick work.' },
    {
      t: 'recap',
      mistakes: [
        ['Starting processes without `if __name__ == "__main__":`.', 'A `RuntimeError` on Windows and Mac, and since Python 3.14 on Linux too.', 'Each process reads the file again, so the start must stand below that line.'],
        ['Giving a lambda to a pool of processes.', 'An error: it can’t be pickled.', 'Use a function written with `def` at the top of the file.'],
      ],
      points: [
        'Waiting: asyncio or threads. Calculating: processes.',
        'The GIL lets one thread at a time run Python code.',
        'Measure first, then choose.',
      ],
    },
    {
      t: 'make',
      id: 'chunks',
      title: 'Share the work out',
      task: 'Before several workers can calculate, the work must be cut. Write `parts(n, k)`: cut the numbers 0 to n − 1 into **k** ranges, as equal as possible, the longer ones first. Print them, then the sum of squares, added up from the parts.',
      tests: [
        { input: '10 3\n', output: '(0, 4) (4, 7) (7, 10)\n285\n' },
        { input: '6 2\n', output: '(0, 3) (3, 6)\n55\n' },
      ],
      hints: ['`size, rest = divmod(n, k)`.', 'The first `rest` parts get one more.', 'Each part begins where the one before ended.'],
      slips: [
        { id: 'lost-rest', out: ['(0, 3) (3, 6) (6, 9)\n204\n', '(0, 3) (3, 6)\n55\n'], say: 'The last number is missing. 10 does not go into 3 evenly: share out the rest.' },
        { id: 'all-last', out: ['(0, 3) (3, 6) (6, 10)\n285\n', '(0, 3) (3, 6)\n55\n'], say: 'The sum is right, but the longer part stands last. Give the first ones one more.' },
      ],
    },
    { t: 'check', ids: ['as-co-which', 'as-co-gil', 'as-co-cost'] },
    {
      t: 'deeper',
      title: 'Python without the GIL',
      blocks: [
        {
          t: 'md',
          md: `\`\`\`python
from concurrent.futures import ProcessPoolExecutor

if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        print(sum(pool.map(squares, parts(10_000_000, 8))))
\`\`\`

Each process has its own Python and its own memory. What goes in and out is packed and sent (pickle), so give them few large pieces, not many small ones. The \`if __name__\` line is needed, because each process reads the file again (on Linux since Python 3.14).

The GIL keeps the counts of *How objects live* right. Since Python 3.13 there is a second build **without** it, "free-threaded" Python. There, threads can calculate side by side. NumPy lets go of the key during its own long calculations.

Before all that: measure. A better algorithm often gains more than eight cores.

Read more: [concurrent.futures](https://docs.python.org/3/library/concurrent.futures.html), [PEP 703](https://peps.python.org/pep-0703/), [Free-threading](https://docs.python.org/3/howto/free-threading-python.html). Ramalho, *Fluent Python*, chapters 19 and 20. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [loop, gather, threads, gil]
