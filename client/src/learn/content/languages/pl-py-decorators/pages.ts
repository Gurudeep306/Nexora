import type { Page } from '@/learn/types'

/* Decorators: the shared words. The Python is in in/python.ts. */

const wrap: Page = {
  id: 'wrap',
  title: 'What the @ does',
  summary: 'The function gets a coat.',
  blocks: [
    { t: 'viz', algo: 'pl-py-dec-wrap', caption: 'Follow the arrow of the name hello.' },
    { t: 'syntax', id: 'at', title: 'The long and the short way' },
    {
      t: 'lab',
      id: 'when',
      title: 'When does it run?',
      ask: {
        q: 'hello is never called. What is printed?',
        options: ['wrapping hello, end', 'end', 'wrapping hello, hi, end'],
        miss: ['', 'The decorator runs at def, not at the call.', 'hi would need a call.'],
        answer: 0,
        why: 'The line with @ runs as soon as Python reads the def.',
      },
    },
    { t: 'breakit', id: 'called', title: 'Politely, please', say: 'It should print please sit.' },
    { t: 'arrange', id: 'excl', title: 'With an exclamation mark', goal: 'The decorator adds a ! to what a function gives. It prints go!' },
    {
      t: 'make',
      id: 'register',
      title: 'A list of commands',
      task: 'Write the decorator `command`. It puts the function into the dict `commands` under its **name**, and gives it back **unchanged**. For an unknown command, print `unknown`. The last line calls `hello()` itself.',
      tests: [
        { input: 'hello bye dance\n', output: 'namaste\nsee you\nunknown\nnamaste\n' },
        { input: 'bye\n', output: 'see you\nnamaste\n' },
      ],
      hints: ['A function knows its name: `f.__name__`.', 'There is no wrapper here: `commands[f.__name__] = f`, then `return f`.', '`commands.get(name)` gives None for an unknown one.'],
      slips: [
        { id: 'one-only', out: ['see you\nsee you\nsee you\nnamaste\n', 'see you\nnamaste\n'], say: 'Every word runs the same command. Which key do you store it under, and look for?' },
        { id: 'silent', out: ['namaste\nsee you\nnamaste\n', 'see you\nnamaste\n'], say: 'dance should answer unknown, not nothing.' },
        { id: 'no-return', out: [{ stops: 'NoneType' }, { stops: 'NoneType' }], say: 'hello has become None. What a decorator gives back takes the name. Give the function back.' },
      ],
    },
    { t: 'check', ids: ['de-wr-same', 'de-wr-when', 'de-wr-known'] },
    {
      t: 'deeper',
      title: 'Functions are values',
      blocks: [
        {
          t: 'md',
          md: `All this works because a function is an object like any other. You can put it in a list, give it to a function, and get one back.

The wrapper remembers \`f\` though \`loud\` has long ended. That is a **closure**. You met it in *Closures*, and can look at it: \`hello.__closure__\`.

A decorator need not wrap anything. \`@command\` only writes the function down. Web frameworks work this way: \`@app.get("/users")\` puts your function into a table of addresses.

Classes can be decorated as well. \`@dataclass\` is one.

Read more: [Function definitions](https://docs.python.org/3/reference/compound_stmts.html#function-definitions), [PEP 318](https://peps.python.org/pep-0318/). Ramalho, *Fluent Python*, chapter 9. Beazley and Jones, *Python Cookbook*, recipe 9.1.`,
        },
      ],
    },
  ],
}

const args: Page = {
  id: 'args',
  title: 'A coat that fits everyone',
  summary: '*args, **kwargs, return and wraps.',
  blocks: [
    { t: 'viz', algo: 'pl-py-dec-args', caption: 'Packed at the door, unpacked behind it.' },
    { t: 'syntax', id: 'pattern', title: 'The pattern to copy' },
    {
      t: 'lab',
      id: 'name',
      title: 'Who are you?',
      ask: {
        q: 'There is no @wraps here. What is printed?',
        options: ['add', 'wrapper', 'plain'],
        miss: ['The name add points to another function now.', '', 'plain has done its work and is gone.'],
        answer: 1,
        why: 'Error messages and help would say wrapper everywhere. @wraps(f) copies the name and the description.',
      },
    },
    { t: 'breakit', id: 'no-return', title: 'Counted, but where is it?', say: 'It should print 5.' },
    {
      t: 'make',
      id: 'cache',
      title: 'Never the same work twice',
      task: 'Write the decorator `remember`. It keeps results in a dict with the **arguments** as the key, and calls the function only for new ones. The program counts the real calls.',
      tests: [
        { input: '4 5 4 4\n', output: '16 25 16 16\ncalls: 2\n' },
        { input: '0 0 7\n', output: '0 0 49\ncalls: 2\n' },
      ],
      hints: ['The dict is made in `remember`, outside of the wrapper.', '`if args not in seen: seen[args] = f(*args)`.', 'args is a tuple, so it can be a key.'],
      slips: [
        { id: 'fresh', out: ['16 25 16 16\ncalls: 4\n', '0 0 49\ncalls: 3\n'], say: 'It calculates every time. If the dict is made inside the wrapper, it is empty at each call.' },
        { id: 'one-key', out: ['16 16 16 16\ncalls: 1\n', '0 0 0\ncalls: 1\n'], say: '5 got the answer of 4. The key has to be the arguments.' },
        { id: 'zero', out: ['16 25 16 16\ncalls: 2\n', '0 0 49\ncalls: 3\n'], say: '0 was worked out twice. An answer of 0 counts as false. Ask whether the key is there, not what it holds.' },
      ],
    },
    { t: 'check', ids: ['de-ar-star', 'de-ar-return', 'de-ar-wraps'] },
    {
      t: 'deeper',
      title: 'Ready-made ones',
      blocks: [
        {
          t: 'md',
          md: `| | |
|---|---|
| \`@functools.cache\` | remembers results, as in the task |
| \`@property\`, \`@classmethod\` | see *Classes* and *Properties* |
| \`@dataclass\` | writes the methods |
| \`@contextmanager\` | see *with* |

\`functools.wraps\` also stores the old function in \`__wrapped__\`, so that a test can get at it without the coat.

Write one when the **same** thing goes around **many** functions: timing, logging, permission, trying again. For a single function, just write it inside.

Read more: [functools.wraps](https://docs.python.org/3/library/functools.html#functools.wraps). Slatkin, *Effective Python*, "Define Function Decorators with functools.wraps". Beazley and Jones, *Python Cookbook*, recipe 9.2.`,
        },
      ],
    },
  ],
}

const params: Page = {
  id: 'params',
  title: 'A decorator with a setting',
  summary: '@repeat(3): first a call, then a decorator.',
  blocks: [
    { t: 'viz', algo: 'pl-py-dec-params', caption: 'Each floor knows what the ones above it got.' },
    { t: 'syntax', id: 'three', title: 'Three functions inside each other' },
    {
      t: 'lab',
      id: 'unit',
      title: 'With a unit',
      ask: {
        q: 'What is printed?',
        options: ['5 km', '5', 'km 5'],
        miss: ['', 'The wrapper adds the unit.', 'Look at the order in the f-string.'],
        answer: 0,
        why: 'unit("km") gives the decorator, which remembers km.',
      },
    },
    { t: 'breakit', id: 'no-brackets', title: 'Twice by default', say: 'It should print ding ding.' },
    { t: 'arrange', id: 'at-most', title: 'Not more than', goal: 'Whatever the function gives, at most 100 comes out. It prints 100.' },
    {
      t: 'make',
      id: 'retry',
      title: 'Try again',
      task: 'Write `retry(times)`. The function is tried **at most** that many times. If it raises a ValueError, try again; if the last try fails too, let the error out. The numbers say how the tries go: 0 fails.',
      tests: [
        { input: '3\n0 0 5\n', output: 'try 1\ntry 2\ntry 3\ngot 5\n' },
        { input: '2\n0 0 5\n', output: 'try 1\ntry 2\ngave up\n' },
        { input: '3\n8\n', output: 'try 1\ngot 8\n' },
      ],
      hints: ['In the wrapper: `for i in range(times):` with try inside.', '`return f(*args, **kwargs)` in the try leaves at the first success.', 'In except: `if i == times - 1: raise`.'],
      slips: [
        { id: 'one-more', out: ['try 1\ntry 2\ntry 3\ngot 5\n', 'try 1\ntry 2\ntry 3\ngot 5\n', 'try 1\ngot 8\n'], say: 'With 2 it was tried 3 times. The first try counts, too.' },
        { id: 'swallows', out: ['try 1\ntry 2\ntry 3\ngot 5\n', 'try 1\ntry 2\ngot None\n', 'try 1\ngot 8\n'], say: 'After the last try the error has vanished, and None comes out. Let it go on with raise.' },
      ],
    },
    { t: 'check', ids: ['de-pa-long', 'de-pa-floors', 'de-pa-bare'] },
    {
      t: 'deeper',
      title: 'With and without brackets',
      blocks: [
        {
          t: 'md',
          md: `Some decorators work both ways, such as \`@dataclass\` and \`@dataclass(frozen=True)\`. The trick:

\`\`\`python
def repeat(f=None, *, times=2):
    if f is None:
        return partial(repeat, times=times)
    ...
\`\`\`

Without brackets, f is the function at once. With them, f is missing, and a function that waits for it comes back.

A class can be a decorator, too. \`__init__\` takes the settings, and \`__call__\` the function. That is easier to read when there is much to remember.

Read more: Beazley and Jones, *Python Cookbook*, recipes 9.4 to 9.6 and 9.9. Ramalho, *Fluent Python*, chapter 9. [functools.partial](https://docs.python.org/3/library/functools.html#functools.partial).`,
        },
      ],
    },
  ],
}

const stack: Page = {
  id: 'stack',
  title: 'Two on one, and a coat with a memory',
  summary: 'The order counts, and a wrapper can count.',
  blocks: [
    { t: 'viz', algo: 'pl-py-dec-stack', caption: 'Turn the order around, and look at the ends.' },
    { t: 'syntax', id: 'stack', title: 'Read from the bottom' },
    {
      t: 'lab',
      id: 'shared-count',
      title: 'Whose number is it?',
      ask: {
        q: 'a is called twice, b once. What is printed?',
        options: ['2 1', '3 3', '1 1'],
        miss: ['', 'Each function got a wrapper of its own.', 'The number stays between the calls.'],
        answer: 0,
        why: 'The number is kept on the wrapper, and each decorated function has its own one.',
      },
    },
    { t: 'breakit', id: 'wrong-order', title: 'First check, then remember', say: 'It should print 4 and then no: only positive numbers are allowed.' },
    {
      t: 'make',
      id: 'limit',
      title: 'Only so many calls',
      task: 'Write `limit(n)`: a function may be called **n times**. After that, the wrapper gives `"limit"` and does not call it. Each function counts for itself.',
      tests: [
        { input: 'a a a b a\n', output: 'a\na\nlimit\nb\nlimit\n' },
        { input: 'b b a\n', output: 'b\nlimit\na\n' },
      ],
      hints: ['Keep the number on the wrapper: `wrapper.calls = 0`, set in deco.', 'Or a variable in deco, with `nonlocal calls` in the wrapper.', 'If the number has reached n: `return "limit"`.'],
      slips: [
        { id: 'too-late', out: ['a\na\na\nb\nlimit\n', 'b\nb\na\n'], say: 'Each one runs once too often. Compare before you count, and look at the =.' },
        { id: 'together', out: ['a\na\nlimit\nlimit\nlimit\n', 'b\nlimit\na\n'], say: 'a and b share one number. It belongs into deco, not outside of everything.' },
      ],
    },
    { t: 'check', ids: ['de-st-order', 'de-st-keep', 'de-st-choose'] },
    {
      t: 'deeper',
      title: 'Three places to keep a number',
      blocks: [
        {
          t: 'md',
          md: `- On the wrapper: \`wrapper.calls\`. It can be read from outside.
- In the closure: \`calls = 0\` in deco, and \`nonlocal calls\` in the wrapper. It is hidden.
- In a class with \`__call__\`: \`self.calls\`. Clear, if there is more to keep.

On methods, a class as a decorator needs care: it gets no self by itself. A function as a wrapper just works, because functions are descriptors.

With several of them, put the ones that may **refuse** on top, and the ones that save work, such as a cache, close to the function.

Read more: [Glossary: decorator](https://docs.python.org/3/glossary.html#term-decorator). Ramalho, *Fluent Python*, chapter 9. Beazley and Jones, *Python Cookbook*, recipes 9.5 and 9.9.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [wrap, args, params, stack]
