import type { Page } from '@/learn/types'

/* with: the shared words. The Python is in in/python.ts. */

const door: Page = {
  id: 'door',
  title: 'Whatever happens, tidy up',
  summary: 'One way in, one way out.',
  blocks: [
    { t: 'viz', algo: 'pl-py-wit-door', caption: 'Play it once with an error, once without.' },
    { t: 'syntax', id: 'two', title: 'Two methods make a door' },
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
    { t: 'breakit', id: 'no-self', title: 'What does as get?', say: 'It should print tea.' },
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
    { t: 'viz', algo: 'pl-py-wit-error', caption: 'One word decides: True or False.' },
    { t: 'syntax', id: 'exit', title: 'What __exit__ is told' },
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
    { t: 'breakit', id: 'eats-all', title: 'Nothing happened?', say: 'It should say that the price is no number.' },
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
    { t: 'viz', algo: 'pl-py-wit-halves', caption: 'You know this sleep from generators.' },
    { t: 'syntax', id: 'cm', title: 'contextmanager' },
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
    { t: 'breakit', id: 'no-finally', title: 'Back to the old setting', say: 'It should print normal, even after the error.' },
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
