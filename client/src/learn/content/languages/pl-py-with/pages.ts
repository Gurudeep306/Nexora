import type { Page } from '@/learn/types'

/* with: the shared words. The Python is in in/python.ts. */

const door: Page = {
  id: 'door',
  title: 'Whatever happens, tidy up',
  summary: 'One way in, one way out.',
  blocks: [
    {
      t: 'start',
      title: 'Closed again, whatever happens',
      scene: 'You take money from the till, and halfway through the fire alarm rings. The drawer stays open. If only it closed by itself when you leave.',
      before: 'Without `with`, you write the closing line at the end yourself.',
      trouble: 'An error or an early return jumps over that line. The file stays open, or the money is already gone.',
      idea: '`with` is a door with a **closer**. On the way in `__enter__` runs, on the way out `__exit__`, no matter why you leave.',
      like: [
        ['door', 'The room behind the door', 'the **block** under with'],
        ['key', 'Going in', '`__enter__`'],
        ['lock', 'The door falls shut behind you', '`__exit__`'],
      ],
      terms: [
        ['Context manager', 'An object with `__enter__` and `__exit__`. It can stand after `with`.'],
        ['Block', 'The indented lines under `with`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-wit-story-till', caption: 'Now give the drawer a spring, and let the alarm ring.' },
    {
      t: 'reason',
      steps: [
        ['What must always happen at the end?', 'What I opened has to be closed: a file, a lock, a connection.'],
        ['Why isn’t a line at the end enough?', 'Because I may never get there. An error, a `return`, a `break`: they all jump over it.'],
        ['How many ways out are there?', 'Too many to think of each time. So the closing shouldn’t depend on the way.'],
        ['What do all of them have in common?', 'They **leave** the block. If something watched the border of the block, it would notice every one.'],
        ['What would that something need to know?', 'What to do on the way in, and what on the way out. Two methods, `__enter__` and `__exit__`.'],
        ['What is it called?', 'A **context manager**, and `with` is the word that uses it.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-wit-door', caption: 'Play it once with an error, once without.' },
    { t: 'syntax', id: 'two', title: 'Two methods make a door' },
    {
      t: 'recipe',
      title: 'How to build one, and why',
      steps: [
        ['In `__enter__`, open, switch on or remember.', 'It runs before the first line of the block.'],
        ['End it with `return self`.', 'That is what the name after `as` gets.'],
        ['In `__exit__(self, kind, error, trace)`, put everything back.', 'It runs after the last line, after a return, and after an error.'],
        ['Look at `kind` if success and failure differ.', 'It is `None` if all went well.'],
      ],
    },
    {
      t: 'lab',
      id: 'return-too',
      title: 'Leaving with return',
      ask: {
        q: 'return stands inside the with. What is printed?',
        options: ['in out 5', 'in 5', 'in 5 out'],
        miss: ['', '__exit__ runs on this way out, too.', 'First out, then the value reaches print.'],
        answer: 0,
        why: 'return, break and errors all go through __exit__.',
      },
    },
    {
      t: 'worked',
      title: 'Without an error this time',
      goal: 'The same door, and step_two works. Which lines run now?',
      algo: 'pl-py-wit-door',
      input: { e: 'no' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Silence, please',
          ask: 'In a cinema the lights go down for the film, and up again after it. Even if the film breaks. What goes where?',
          work: ['`__enter__`: lights down.', 'The block: the film.', '`__exit__`: lights up, also when an error ended the block.'],
          answer: 'The lights are in the two methods, the film is in the block.',
        },
        {
          title: 'Two files',
          ask: 'You copy from one file to another: `with open(a) as f, open(b, "w") as g:`. An error comes in the middle. What is closed?',
          work: ['Leaving the block calls the way out of both.', 'The one opened last is closed first.'],
          answer: 'Both, g and then f. Only then does the error go on.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Files', '`with open(…) as f:` closes the file.'],
        ['Locks between threads', 'Taken on the way in, given back on the way out.'],
        ['Changes in a database', 'In Python’s `sqlite3`, `with con:` saves if all went well, and takes everything back after an error.'],
      ],
      avoid: [
        'There is nothing to close or put back.',
        'The object should live longer than the block. After it, it is closed.',
      ],
    },
    { t: 'breakit', id: 'no-self', title: 'What does as get?', say: 'It should print tea.' },
    {
      t: 'recap',
      mistakes: [
        ['Using the file after the block.', '`ValueError: I/O operation on closed file.`', 'Do the work inside, or keep the text you have read.'],
        ['Writing `__exit__(self)` without the other three.', '`TypeError: … takes 1 positional argument but 4 were given`', 'Python always passes kind, error and trace.'],
      ],
      points: [
        'In through `__enter__`, out through `__exit__`, always.',
        '`as` gets what `__enter__` returns.',
        'Several doors close in reverse order.',
      ],
    },
    { t: 'arrange', id: 'lamp', title: 'On and off again', goal: 'The lamp is on inside the block, and off after it. It prints True False.' },
    {
      t: 'make',
      id: 'undo',
      title: 'Only if all goes well',
      task: 'Write the class `Transaction(account)`. If the block ends with an error, the balance goes **back** to what it was at the start, and the error goes on.',
      tests: [
        { input: '100\n-30 -20\n-50 -80\n10\n', output: 'ok 50\nundone 50\nok 60\n' },
        { input: '10\n-20\n5 -15\n', output: 'undone 10\nok 0\n' },
      ],
      hints: ['In `__enter__`: `self.old = self.account.balance`.', '`__exit__(self, kind, error, trace)`: kind is None if all went well.', 'Give back nothing, so that the error goes on.'],
      slips: [
        { id: 'never', out: ['ok 50\nundone 0\nok 10\n', 'undone 10\nok 0\n'], say: 'The 50 that was already taken is gone. Bring the old balance back.' },
        { id: 'always', out: ['ok 100\nundone 100\nok 100\n', 'undone 10\nok 10\n'], say: 'The balance goes back even when all went well. Look at kind first.' },
        { id: 'swallows', out: ['ok 50\nok 50\nok 60\n', 'ok 10\nok 0\n'], say: 'The balance is right, but the program says ok. __exit__ gave back something true, and that stops the error.' },
      ],
    },
    { t: 'check', ids: ['wi-do-order', 'wi-do-known', 'wi-do-as'] },
    {
      t: 'deeper',
      title: 'Compared with try and finally',
      blocks: [
        {
          t: 'md',
          md: `\`\`\`python
f = open("a.txt")
try:
    ...
finally:
    f.close()
\`\`\`

does the same as \`with open("a.txt") as f:\`. But the finally has to be written at each place, and it is forgotten. With with, it is written once, by whoever wrote the class.

You find it wherever something must be given back: files, locks, connections to a database, temporary folders, settings for a while.

Several at once: \`with open(a) as f, open(b) as g:\`. They are closed in reverse order.

Read more: [The with statement](https://docs.python.org/3/reference/compound_stmts.html#the-with-statement), [PEP 343](https://peps.python.org/pep-0343/). Ramalho, *Fluent Python*, chapter 18. Beazley and Jones, *Python Cookbook*, recipe 8.3.`,
        },
      ],
    },
  ],
}

const errors: Page = {
  id: 'errors',
  title: 'What about the error?',
  summary: 'True stops it. Anything else lets it go on.',
  blocks: [
    {
      t: 'start',
      title: 'Report it, or keep it quiet?',
      scene: 'You guard a building at night. A dripping tap you close yourself. A fire you have to report. Never treat a fire like a dripping tap.',
      before: 'You write the same `try` and `except` around every risky step.',
      trouble: 'Ten steps, ten copies. One of them catches too much and hides a real fault.',
      idea: '`__exit__` is **told** which error it was. `True` means “I have dealt with it”. Anything false lets the error go on.',
      like: [
        ['water', 'The dripping tap', 'an error you **expect**'],
        ['loud', 'The fire, reported further', 'an error that **goes on**'],
        ['question', '“Is this one for me?”', 'looking at `kind`'],
      ],
      terms: [
        ['kind', 'The class of the error, such as `KeyError`, or `None`.'],
        ['To stop an error', 'The program goes on below the block, as if nothing had happened.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-wit-story-night', caption: 'Try the fire. Who has to hear of it?' },
    {
      t: 'reason',
      steps: [
        ['What does `__exit__` get to know?', 'Whether there was an error, and which one. Without one, it gets `None`.'],
        ['Why is it told?', 'Because success and failure may need different endings: keep the changes, or undo them.'],
        ['What happens to the error afterwards?', 'Normally it goes on, to those who called. That is good, they have to know.'],
        ['Is there an error nobody has to know about?', 'Now and then: deleting a file that is already gone. I wanted it gone, so all is well.'],
        ['How do I say “this one is dealt with”?', '`__exit__` returns `True`. Every other answer lets the error go on.'],
        ['What is the danger?', 'To say `True` too often. So compare the **`kind`** first, and stop only the one you expect.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-wit-error', caption: 'One word decides: True or False.' },
    { t: 'syntax', id: 'exit', title: 'What __exit__ is told' },
    {
      t: 'recipe',
      title: 'How to decide, and why',
      steps: [
        ['First tidy up, in every case.', 'An error is no reason to leave things open.'],
        ['Ask whether `kind` is one you expect.', 'Only what you know can you deal with.'],
        ['Return `True` for exactly these.', 'Python then goes on below the block.'],
        ['For all others, return nothing.', '`None` counts as false, and the error goes on.'],
      ],
    },
    {
      t: 'lab',
      id: 'suppress',
      title: 'Ready-made',
      ask: {
        q: 'What is printed?',
        options: ['a c', 'a b c', 'a, then an error'],
        miss: ['', 'The error ends the block. It does not go back in.', 'suppress stops exactly this error.'],
        answer: 0,
        why: 'The block is left at the error. suppress stops it, and the program goes on below.',
      },
    },
    {
      t: 'worked',
      title: 'Not the one it waits for',
      goal: 'A ValueError comes now, and the class only stops KeyError.',
      algo: 'pl-py-wit-error',
      input: { e: 'ValueError' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A folder that is there already',
          ask: 'You make a folder, and it may exist. Which error may be stopped, and which not?',
          work: ['“It is there already” is fine: `FileExistsError`.', '“You are not allowed” is a real problem: `PermissionError`.'],
          answer: 'Only the first: `with suppress(FileExistsError):`',
        },
        {
          title: 'Money from A to B',
          ask: 'In the block, 100 goes away from A, then an error comes. What should `__exit__` do and return?',
          work: ['`kind` is not `None`, so something went wrong.', 'Undo: A gets its 100 back.', 'The caller must know that nothing was sent.'],
          answer: 'Undo it, and don’t return `True`. The error goes on.',
        },
        {
          title: 'Nothing goes wrong',
          ask: 'The block ends without an error. What is `__exit__` told?',
          algo: 'pl-py-wit-error',
          input: { e: 'none' },
          answer: '`None`. There is no error to stop, so its answer plays no part.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['An error that doesn’t matter', '`with suppress(FileNotFoundError):` for deleting a file that may be gone already.'],
        ['Tests', '`with self.assertRaises(ValueError):` passes only if the error comes.'],
        ['Undo and pass on', 'Take the change back, and let the caller know.'],
      ],
      avoid: [
        'You only want to try something once. `try` and `except` show it more clearly.',
        'Stopping errors so that it looks tidy. The fault is still there, only unseen.',
      ],
    },
    { t: 'breakit', id: 'eats-all', title: 'Nothing happened?', say: 'It should say that the price is no number.' },
    {
      t: 'recap',
      mistakes: [
        ['Raising the error again inside `__exit__`.', 'It works, but the report gets longer and harder to read.', 'Return nothing. Then it goes on by itself.'],
        ['Expecting the block to go on after a stopped error.', 'The rest of the block is skipped.', 'Put less into the block, or one `with` per step.'],
      ],
      points: [
        '`True` stops the error, everything else lets it go.',
        'The block is over in any case.',
        'Stop only errors that you can name.',
      ],
    },
    {
      t: 'make',
      id: 'report',
      title: 'Report and go on',
      task: 'Write the class `Step(name)`. At the end of the block it prints `name: ok`, or `name: failed (KIND)` with the name of the error. A **ValueError** or **ZeroDivisionError** is stopped, others go on.',
      tests: [
        { input: '6 3\n6 0\nx 1\n', output: '2.0\nline 1: ok\nline 2: failed (ZeroDivisionError)\nline 3: failed (ValueError)\ndone\n' },
        { input: '5\n1 1\n', output: 'line 1: failed (IndexError)\nstopped\n' },
      ],
      hints: ['kind is None, or the class of the error. Its name is `kind.__name__`.', '`return kind in (ValueError, ZeroDivisionError)` is True or False.', 'With `issubclass(kind, …)` children count too, but kind must not be None there.'],
      slips: [
        { id: 'stops-all', out: ['2.0\nline 1: ok\nline 2: failed (ZeroDivisionError)\nline 3: failed (ValueError)\ndone\n', 'line 1: failed (IndexError)\n1.0\nline 2: ok\ndone\n'], say: 'The IndexError was stopped as well. Only the two that were named should be.' },
        { id: 'always-ok', out: ['2.0\nline 1: ok\nline 2: ok\nline 3: ok\ndone\n', 'line 1: ok\nstopped\n'], say: 'Every step says ok, even the failed ones. Ask whether kind is None.' },
      ],
    },
    { t: 'check', ids: ['wi-er-return', 'wi-er-args', 'wi-er-when'] },
    {
      t: 'deeper',
      title: 'Careful with True',
      blocks: [
        {
          t: 'md',
          md: `Stopping an error is the exception. Most classes only tidy up, and let it go on. A \`return self.close()\` at the end can stop errors by accident, if close happens to give back something true.

If \`__enter__\` itself fails, \`__exit__\` does **not** run. So get one thing in each, and nest several.

In the standard library: \`contextlib.suppress\` stops named errors, \`contextlib.redirect_stdout\` catches what is printed, \`tempfile.TemporaryDirectory\` gives a folder that disappears.

Read more: [__exit__](https://docs.python.org/3/reference/datamodel.html#object.__exit__), [contextlib](https://docs.python.org/3/library/contextlib.html). Ramalho, *Fluent Python*, chapter 18. Slatkin, *Effective Python*, "Consider contextlib and with Statements for Reusable try/finally Behavior".`,
        },
      ],
    },
  ],
}

const halves: Page = {
  id: 'halves',
  title: 'A door from a generator',
  summary: 'One function, one yield, no class.',
  blocks: [
    {
      t: 'start',
      title: 'Before and after, in one recipe',
      scene: 'Lay the table, eat, clear the table. The first and the last step belong together. What is eaten in between changes every day.',
      before: 'You write a class with two methods, only to run one line before and one after.',
      trouble: 'Eight lines for two. And what belongs together stands in two separate places.',
      idea: 'Write both steps in **one function** and put a `yield` between them. There the block runs.',
      like: [
        ['food', 'Laying the table', 'the lines **before** yield'],
        ['clock', 'The meal, whatever it is', '`yield`: the **block** runs'],
        ['recycle', 'Clearing away', 'the lines **after** yield'],
      ],
      terms: [
        ['`@contextmanager`', 'Makes something for `with` out of a generator.'],
        ['`finally`', 'Its lines run in every case, also after an error.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-wit-story-table', caption: 'Where is the helper while you eat?' },
    {
      t: 'reason',
      steps: [
        ['What do I have?', 'One thing to do before, and one after. They belong together.'],
        ['Why does the class feel too big?', 'It tears the two apart, into two methods, and what one knows must be kept in `self` for the other.'],
        ['How would I like to write it?', 'As one function, from top to bottom: before, then the block, then after.'],
        ['But the block isn’t in my function. How can it run in the middle?', 'My function would have to pause there, and go on later.'],
        ['Do I know something that can pause?', 'Yes, a generator. At **`yield`** it falls asleep, and the block runs.'],
        ['What if the block ends with an error?', 'The error comes in at the `yield`. With `try` and `finally` around it, the second half runs all the same.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-wit-halves', caption: 'You know this sleep from generators.' },
    { t: 'syntax', id: 'cm', title: 'contextmanager' },
    {
      t: 'recipe',
      title: 'How to write one, and why',
      steps: [
        ['Import `contextmanager` and put it above the function.', 'It adds `__enter__` and `__exit__` for you.'],
        ['Write the opening lines.', 'They run on the way in.'],
        ['Then `yield`, exactly once. Give a value if `as` should get one.', 'The function sleeps while the block runs.'],
        ['Put `try:` around the yield, and the closing lines in `finally:`.', 'An error in the block comes out at the yield.'],
      ],
    },
    {
      t: 'lab',
      id: 'nested',
      title: 'One in the other',
      ask: {
        q: 'What is printed?',
        options: ['<a><b>x</b></a>', '<a><b>x</a></b>', '<a></a><b>x</b>'],
        miss: ['', 'The last one opened is the first one closed.', 'a is still open when b begins.'],
        answer: 0,
        why: 'They close in reverse order, as on a stack.',
      },
    },
    {
      t: 'worked',
      title: 'Another tag, step by step',
      goal: 'with tag("b"): what is written, and when does the function sleep?',
      algo: 'pl-py-wit-halves',
      input: { t: 'b' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How long did it take?',
          ask: '`with timer():` should print the seconds that the block took. What stands in the function?',
          work: ['Before: `start = time.perf_counter()`.', '`try: yield`, for the block.', '`finally:` print the time now, minus `start`.'],
          answer: '`start` is an ordinary name. It is still there after the yield.',
        },
        {
          title: 'Something to work with',
          ask: '`with open_shop("Om") as shop:` Where does the value for shop come from?',
          work: ['The function makes the shop before the `yield`.', '`yield shop` hands it over, and falls asleep.', 'After the block, it closes the shop.'],
          answer: 'From the `yield`. What you yield is what `as` gets.',
        },
        {
          title: 'A short tag',
          ask: 'The tag is p. What is printed, line by line?',
          algo: 'pl-py-wit-halves',
          input: { t: 'p' },
          answer: '`<p>`, News, `</p>`. The function still knew the name after its sleep.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A setting for a while', '`decimal.localcontext()` changes the precision only inside the block.'],
        ['Measuring time', 'Look at the clock, let the block run, look again.'],
        ['Catching what is printed', '`contextlib.redirect_stdout` sends it somewhere else for a while.'],
      ],
      avoid: [
        'The object has more methods, or much to remember. Write a class.',
        'The same `with` object is used twice. The generator is used up after one time.',
      ],
    },
    { t: 'breakit', id: 'no-finally', title: 'Back to the old setting', say: 'It should print normal, even after the error.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the `yield`.', '`TypeError: \'NoneType\' object is not an iterator`', 'One yield marks the place for the block.'],
        ['Leaving out the brackets: `with door:`.', '`TypeError: \'function\' object does not support the context manager protocol`', '`with door():`'],
      ],
      points: [
        'Before yield is the way in, after it the way out.',
        '`yield x` gives x to `as`.',
        'Without `finally`, an error skips the way out.',
      ],
    },
    { t: 'arrange', id: 'title', title: 'A line above and below', goal: 'Print a line before the block and after it: ---, hi, ---.' },
    {
      t: 'make',
      id: 'indent',
      title: 'Steps inside steps',
      task: 'Write `section(name)` with `@contextmanager`. `say(text)` prints with **two spaces** for each open section. On the way in the name is printed, and on the way out the depth goes back, **also after an error**.',
      tests: [
        { input: 'good\n', output: 'trip\n  pack\n    shirt\n    good\n  bus\nhome\n' },
        { input: 'bad\n', output: 'trip\n  pack\n    shirt\n  oh no\nhome\n' },
      ],
      hints: ['`global depth`, then `say(name)` and `depth += 1`, then yield.', 'After the yield: `depth -= 1`.', 'Put `try:` around the yield, and the way back into `finally:`.'],
      slips: [
        { id: 'no-finally', out: ['trip\n  pack\n    shirt\n    good\n  bus\nhome\n', 'trip\n  pack\n    shirt\n    oh no\n  home\n'], say: 'After an error the depth stays too large. What must run in every case belongs in finally.' },
        { id: 'never-back', out: ['trip\n  pack\n    shirt\n    good\n    bus\n    home\n', 'trip\n  pack\n    shirt\n    oh no\n    home\n'], say: 'It goes further and further to the right. Take the step back after the yield.' },
      ],
    },
    { t: 'check', ids: ['wi-ha-place', 'wi-ha-value', 'wi-ha-once'] },
    {
      t: 'deeper',
      title: 'What happens at the yield',
      blocks: [
        {
          t: 'md',
          md: `If the block raises an error, it comes out **of the yield** in your generator. So you can catch it there: \`except ValueError:\` around the yield, and the error is stopped, unless you raise it again. Without try, the rest of the generator is skipped.

There must be exactly one yield on every way through.

The function can also be used as a decorator: \`@timer()\` above a function wraps each call into the with.

Class or generator? If there is little to remember, the generator. If the object has other methods as well, such as a file, the class.

Read more: [contextmanager](https://docs.python.org/3/library/contextlib.html#contextlib.contextmanager). Ramalho, *Fluent Python*, chapter 18. Beazley and Jones, *Python Cookbook*, recipe 9.22.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [door, errors, halves]
