import type { Page } from '@/learn/types'

/* async, threads and processes: the shared words. The Python is in in/python.ts. */

const loop: Page = {
  id: 'await',
  title: 'await: go on while I wait',
  summary: 'One worker, many tasks, and nobody stands around.',
  blocks: [
    { t: 'viz', algo: 'pl-py-asy-loop', caption: 'Like in a kitchen: the kettle does not need you.' },
    { t: 'syntax', id: 'async', title: 'Two words' },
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
    { t: 'breakit', id: 'no-await', title: 'Where is the tea?', say: 'It should print tea.' },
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
    { t: 'viz', algo: 'pl-py-asy-gather', caption: 'A cell is a second. Compare the two pictures.' },
    { t: 'syntax', id: 'gather', title: 'Start, limit, give up' },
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
    { t: 'breakit', id: 'still-slow', title: 'Two at a time?', say: 'It should print together. Both wait 0.2 s.' },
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
  title: 'Threads: somebody may come in between',
  summary: 'The computer switches whenever it likes.',
  blocks: [
    { t: 'viz', algo: 'pl-py-asy-race', caption: 'Play it with a lock as well: write yes.' },
    { t: 'syntax', id: 'threads', title: 'A pool, and a lock' },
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
    { t: 'breakit', id: 'lost-steps', title: 'Two boxes sold', say: 'It should print 8.' },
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
  blocks: [
    { t: 'viz', algo: 'pl-py-asy-gil', caption: 'Write waiting, and look at the seconds again.' },
    { t: 'syntax', id: 'pools', title: 'One word makes the difference' },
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
    { t: 'breakit', id: 'blocks-all', title: 'The clock stands still', say: 'It should print tick tick work.' },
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

Each process has its own Python and its own memory. What goes in and out is packed and sent (pickle), so give them few large pieces, not many small ones. The \`if __name__\` line is needed, because on Windows and Mac each process reads the file again.

The GIL keeps the counts of *How objects live* right. Since Python 3.13 there is a second build **without** it, "free-threaded" Python. There, threads can calculate side by side. NumPy lets go of the key during its own long calculations.

Before all that: measure. A better algorithm often gains more than eight cores.

Read more: [concurrent.futures](https://docs.python.org/3/library/concurrent.futures.html), [PEP 703](https://peps.python.org/pep-0703/), [Free-threading](https://docs.python.org/3/howto/free-threading-python.html). Ramalho, *Fluent Python*, chapters 19 and 20. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [loop, gather, threads, gil]
