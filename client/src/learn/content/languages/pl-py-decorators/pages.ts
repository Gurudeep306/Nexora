import type { Page } from '@/learn/types'

/* Decorators: the shared words. The Python is in in/python.ts. */

const wrap: Page = {
  id: 'wrap',
  title: 'What the @ does',
  summary: 'The function gets a coat.',
  blocks: [
    {
      t: 'start',
      title: 'The same extra for many functions',
      scene: 'A shop wraps every gift in the same paper. The gifts differ, the wrapping doesn’t. Nobody builds a new toy for that.',
      before: 'Without decorators, you write the extra lines into every single function.',
      trouble: 'Ten functions, ten copies. If the extra changes, you change ten places, and miss one.',
      idea: 'A **decorator** takes a function and gives back a new one with the old one inside. The name then points to the new one.',
      like: [
        ['gift', 'The gift', 'your **function**'],
        ['parcel', 'The gift in its paper', 'the **wrapper**'],
        ['person', 'The one who wraps', 'the **decorator**'],
        ['tag', 'The name tag, now on the parcel', 'the **name** `hello`'],
      ],
      terms: [
        ['Decorator', 'A function that gets a function and gives one back.'],
        ['Wrapper', 'The new function around the old one.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dec-story-gift', caption: 'Watch the tag, not the paper.' },
    {
      t: 'reason',
      steps: [
        ['I want to add something to ten functions. What stays the same?', 'The extra. What differs is only the function in the middle.'],
        ['Can I write the extra once, and leave the middle open?', 'Yes, if the middle is a value that is handed in. In Python a function is a value like any other.'],
        ['What does my helper do with it?', 'It makes a new function: first the extra, then the old one, then perhaps more extra.'],
        ['Why make a new one, and not just call the old one?', 'Because nothing should happen yet. It should happen later, each time somebody calls.'],
        ['How do the callers get the new one?', 'The old name must point to it: `hello = loud(hello)`. Then nobody has to change a call.'],
        ['What is the short way to write this line?', '`@loud` above the function. The helper is called a **decorator**.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dec-wrap', caption: 'Follow the arrow of the name hello.' },
    { t: 'syntax', id: 'at', title: 'The long and the short way' },
    {
      t: 'recipe',
      title: 'How to write one, and why',
      steps: [
        ['Write a function that takes `f`.', 'f is the function to be wrapped.'],
        ['Inside, write `wrapper`: do the extra, call `f()`.', 'It isn’t run yet, only made.'],
        ['Return `wrapper`, without brackets.', 'You hand back the function, not its result.'],
        ['Put `@loud` above a function.', 'It means `hello = loud(hello)`.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another word, step by step',
      goal: 'hello now gives “yes”. Where does the name point, and what is printed?',
      algo: 'pl-py-dec-wrap',
      input: { w: 'yes' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Say when you are finished',
          ask: 'Every function of a program should print “done” at the end. What does the wrapper do?',
          work: ['It calls the old function and keeps the result.', 'It prints “done”.', 'It gives the result back.'],
          answer: 'Call, print, return, in this order. If you return first, “done” is never printed.',
        },
        {
          title: 'When does it run?',
          ask: '`loud` prints “wrapping” in its first line. The program only defines `hello` with `@loud`, and never calls it. What do you see?',
          work: ['The line `@loud` calls `loud(hello)`, right when `hello` is defined.', '`wrapper` runs only when `hello` is called.'],
          answer: '“wrapping”, once. Wrapping happens at the start, not at the call.',
        },
        {
          title: 'One letter',
          ask: 'hello returns “a”. What is printed?',
          algo: 'pl-py-dec-wrap',
          input: { w: 'a' },
          answer: 'A! The wrapper doesn’t care how long the text is.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Tests', '`@pytest.fixture` marks a function that prepares something.'],
        ['Web pages', 'In FastAPI, `@app.get("/")` says which address a function answers.'],
        ['Remembering results', '`@functools.cache` keeps answers.'],
      ],
      avoid: [
        'Only one function needs it. Write the lines inside.',
        'It would hide something surprising. Whoever reads the function may not see it.',
      ],
    },
    { t: 'breakit', id: 'called', title: 'Politely, please', say: 'It should print please sit.' },
    {
      t: 'recap',
      mistakes: [
        ['Returning nothing from the decorator.', 'Later: `TypeError: \'NoneType\' object is not callable`', '`return wrapper`'],
        ['Calling `loud(hello)` and not keeping the result.', 'hello is as it was.', '`hello = loud(hello)`, or `@loud`.'],
      ],
      points: [
        '`@loud` above `hello` means `hello = loud(hello)`.',
        'The decorator runs once, when the function is defined.',
        'The wrapper runs at every call.',
      ],
    },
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
    {
      t: 'start',
      title: 'One wrapping for every size',
      scene: 'The gift shop doesn’t have a box for each gift. It has paper that fits a book, a ball or a bottle.',
      before: 'You write a wrapper with exactly the parameters of one function.',
      trouble: 'For the next function, with three parameters, you need another wrapper.',
      idea: '`*args, **kwargs` takes **whatever** comes in and hands it on unchanged. So one wrapper fits every function.',
      like: [
        ['bag', 'Everything put into one bag', '`*args, **kwargs` in the **def**'],
        ['opened', 'Taken out again, in the same order', '`*args, **kwargs` in the **call**'],
        ['tag', 'The old label stuck on the parcel', '`@wraps(f)`'],
      ],
      terms: [
        ['`*args`', 'All arguments without a name, as a tuple.'],
        ['`**kwargs`', 'All arguments with a name, as a dict.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dec-story-bag', caption: 'Buy nothing at all. Does it still work?' },
    {
      t: 'reason',
      steps: [
        ['My wrapper stands where the old function stood. What will people hand to it?', 'Whatever the old function wanted: nothing, one thing, or five, some of them with names.'],
        ['Can I write that as parameters?', 'Not as fixed ones. The wrapper should fit functions I haven’t even seen.'],
        ['What do I want to do with these values?', 'Nothing. I only hand them on.'],
        ['So what would be enough?', 'A bag. Everything goes in on one side, and comes out in the same order on the other.'],
        ['What comes back from the inside?', 'A result, and that isn’t mine either. I must hand it back, too.'],
        ['How is the bag written?', '**`*args`** takes the values without a name, **`**kwargs`** those with one. The same signs in the call unpack them.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dec-args', caption: 'Packed at the door, unpacked behind it.' },
    { t: 'syntax', id: 'pattern', title: 'The pattern to copy' },
    {
      t: 'recipe',
      title: 'The four things every wrapper needs, and why',
      steps: [
        ['`def wrapper(*args, **kwargs)`.', 'You don’t know what the function will be given.'],
        ['Call `f(*args, **kwargs)`.', 'It gets exactly the same.'],
        ['Return its result.', 'Otherwise every wrapped function gives `None`.'],
        ['Put `@wraps(f)` above the wrapper.', 'It keeps the name and the description of the old one.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another purchase, step by step',
      goal: 'total(15, n=4): what is packed, and what comes back?',
      algo: 'pl-py-dec-args',
      input: { a: '15', n: '4' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How long did it take?',
          ask: 'A decorator `timed` should print how many seconds a function needs. Which functions may it be used on?',
          work: ['Look at the clock, call `f(*args, **kwargs)`, look at the clock again.', 'Print the difference, and return the result.', 'It never looks into the bag.'],
          answer: 'On all of them.',
        },
        {
          title: 'Who are you?',
          ask: 'After decorating, `total.__name__` says “wrapper”. Why, and what helps?',
          work: ['The name `total` points to the wrapper now, and that is what it is called.', '`@wraps(f)` copies name and help text over from f.'],
          answer: 'One line above the wrapper, and it says “total” again.',
        },
        {
          title: 'Nothing to pay',
          ask: 'The price is 0, and n is 5. What comes back?',
          algo: 'pl-py-dec-args',
          input: { a: '0', n: '5' },
          answer: '0. It is a result like any other, and has to be returned.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Writing down each call', 'Name and arguments, for finding a fault.'],
        ['Measuring time', 'Look at the clock before and after.'],
        ['Inside Python itself', '`functools.wraps` is used in `unittest.mock`, so that a patched test keeps its name.'],
      ],
      avoid: [
        'The wrapper needs to know the arguments. Then name them.',
        'Changing arguments in secret. The caller won’t understand the result.',
      ],
    },
    { t: 'breakit', id: 'no-return', title: 'Counted, but where is it?', say: 'It should print 5.' },
    {
      t: 'recap',
      mistakes: [
        ['Only taking `*args`.', '`TypeError: … got an unexpected keyword argument \'n\'`', 'Take `**kwargs` as well.'],
        ['Passing on `f(args, kwargs)` without the stars.', 'f gets one tuple and one dict.', 'With stars in the call too.'],
      ],
      points: [
        'Stars in the `def` pack, stars in the call unpack.',
        'Always return what f gives.',
        '`@wraps(f)` keeps the name.',
      ],
    },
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
    {
      t: 'start',
      title: 'Wrap it three times, please',
      scene: 'At the counter you say: “Double paper, please.” First the shop hears your wish, then it takes the gift, and later someone unwraps it.',
      before: 'You write `twice`, `three_times` and `five_times`.',
      trouble: 'Three decorators that differ in one number.',
      idea: '`@repeat(3)` is **two steps**: `repeat(3)` runs first and gives a decorator. This one then takes the function.',
      like: [
        ['loud', 'Your wish', '`repeat(3)`'],
        ['gift', 'Handing over the gift', '`deco(f)`'],
        ['opened', 'Later, unwrapping', '`wrapper()`'],
      ],
      terms: [
        ['Setting', 'The value in the brackets after the `@`.'],
        ['Closure', 'An inner function that remembers the variables around it.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dec-story-wish', caption: 'At which moment is the number said? When is it used?' },
    {
      t: 'reason',
      steps: [
        ['I want `twice` and `three_times`. What is different between them?', 'One number. So there should be one thing that takes the number.'],
        ['But a decorator takes the function. Where does the number go?', 'It can’t take both at once: after `@` comes one thing, and Python hands it the function.'],
        ['What if I say the number before that?', 'Then `repeat(3)` has to run first, and what it gives back must be a decorator.'],
        ['So how many functions are that?', 'Three. One hears the number, one takes the function, one runs at each call.'],
        ['How does the innermost one still know the number?', 'A function keeps the names it saw where it was made. That is a **closure**.'],
        ['What stands above my function in the end?', '`@repeat(3)`: first the call, then the wrapping. This is a decorator **with a setting**.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dec-params', caption: 'Each floor knows what the ones above it got.' },
    { t: 'syntax', id: 'three', title: 'Three functions inside each other' },
    {
      t: 'recipe',
      title: 'How to build the three floors, and why',
      steps: [
        ['The outermost takes the setting: `def repeat(n):`.', 'It is called first, in the line with the `@`.'],
        ['The middle takes the function: `def deco(f):`.', 'It is the real decorator.'],
        ['The innermost takes the arguments and does the work.', 'It runs at each call, and sees n and f.'],
        ['Each floor returns the one inside it.', 'If one return is missing, `None` comes out.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Twice instead',
      goal: '@repeat(2): which function runs when?',
      algo: 'pl-py-dec-params',
      input: { k: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Only for some',
          ask: '`@needs("admin")` should let only admins call a function. Which of the three functions knows what?',
          work: ['The outermost hears “admin”.', 'The middle one takes the function.', 'The innermost sees who calls, compares with “admin”, and only then calls f.'],
          answer: 'Setting, function, call: always these three.',
        },
        {
          title: 'Forgotten brackets',
          ask: 'Someone writes `@repeat` above `knock`, without a number. What is `n` now?',
          work: ['Python hands the function to what stands after the `@`.', 'That is `repeat` itself, so n is the function `knock`.', '`knock` is now `deco`, which wants a function.'],
          answer: 'The function. The error comes only when `knock()` is called.',
        },
        {
          title: 'Once only',
          ask: 'What does `@repeat(1)` change?',
          algo: 'pl-py-dec-params',
          input: { k: '1' },
          answer: 'One knock, as without it. All three functions still run.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Web addresses', '`@app.get("/users")` in FastAPI needs the address.'],
        ['Trying again', '`@retry(3)` for a network that sometimes fails.'],
        ['A cache with a limit', '`@lru_cache(maxsize=100)`'],
      ],
      avoid: [
        'There is nothing to set. Two floors are enough.',
        'It remembers much and has many settings. A class is easier to read.',
      ],
    },
    { t: 'breakit', id: 'no-brackets', title: 'Twice by default', say: 'It should print ding ding.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting `return deco`.', '`TypeError: \'NoneType\' object is not callable`, in the line with the `@`.', 'Each floor returns the next.'],
        ['Changing the setting inside the wrapper: `n -= 1`.', '`UnboundLocalError` at the first call.', 'Use another name inside, or a `for` with `range(n)`.'],
      ],
      points: [
        '`@repeat(3)` means `knock = repeat(3)(knock)`.',
        'Setting, function, arguments: from outside to inside.',
        'With a setting, the brackets are needed.',
      ],
    },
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
    {
      t: 'start',
      title: 'Which one is on the outside?',
      scene: 'First you put on a shirt, then a coat. From outside, people see the coat. The other way round looks strange.',
      before: 'You write one decorator that does everything: check, count and remember.',
      trouble: 'Sometimes you need only the check. Then you write it a second time.',
      idea: 'Decorators are put on from the **bottom up**. The lowest is next to the function, the top one is outside.',
      like: [
        ['person', 'You', 'the **function**'],
        ['bag', 'The shirt, put on first', 'the **lower** decorator'],
        ['umbrella', 'The coat, put on last', 'the **upper** decorator'],
      ],
      terms: [
        ['Order of wrapping', 'From the function outwards: the lowest `@` first.'],
        ['State', 'What a wrapper remembers from one call to the next, such as a number.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dec-story-coat', caption: 'Turn the order round, and look from outside.' },
    {
      t: 'reason',
      steps: [
        ['Can I put a decorator on something that has one already?', 'Yes. What comes out of the first one is a function again.'],
        ['Which one is put on first?', 'The one next to the function. The other one wraps the result.'],
        ['So how do I read two lines with `@`?', 'From the bottom up, as you dress: the shirt first, then the coat.'],
        ['And when it is called?', 'The other way round. The call meets the outermost one first, and it may even stop there.'],
        ['Does the order matter, then?', 'Often. A guard must be outside, otherwise someone gets past.'],
        ['What is the rule to remember?', '`@a` above `@b` means **`a(b(f))`**. Wrapped from the inside, met from the outside.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dec-stack', caption: 'Turn the order around, and look at the ends.' },
    { t: 'syntax', id: 'stack', title: 'Read from the bottom' },
    {
      t: 'recipe',
      title: 'How to use several, and why',
      steps: [
        ['Read them from the bottom up.', 'That is the order in which they are put on.'],
        ['What may refuse goes on top.', 'Then nothing below it runs for nothing.'],
        ['What saves work, such as a cache, goes to the bottom.', 'It should store the answer of the function itself.'],
        ['To count, keep the number on the wrapper.', 'Each function has its own wrapper, so its own number.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The other way round',
      goal: 'star on top, bold below, and the word chai. What does the text look like?',
      algo: 'pl-py-dec-stack',
      input: { o: 'star', u: 'bold', w: 'chai' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Counter and cache',
          ask: '`@count` counts calls, `@cache` remembers answers. You want to know how often the work is **really** done. Which one is on top?',
          work: ['With `@count` on top, every call is counted, also those the cache answers.', 'With `@cache` on top, only what gets past it reaches the counter.'],
          answer: '`@cache` on top, `@count` below it.',
        },
        {
          title: 'Where does the count live?',
          ask: 'A decorator counts calls. The number must last from one call to the next. Where do you keep it?',
          work: ['A name inside the wrapper begins anew each time.', 'The wrapper itself stays, and it is an object: `wrapper.calls = 0`.', 'Each call adds 1 to that.'],
          answer: 'On the wrapper. From outside, read `hello.calls`.',
        },
        {
          title: 'The same one twice',
          ask: 'Two times star, and the word is tea. What does it look like?',
          algo: 'pl-py-dec-stack',
          input: { o: 'star', u: 'star', w: 'tea' },
          answer: 'Two coats of stars around the word. The second doesn’t know that there is one already.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Django’s views', 'One line asks for a login, another allows only certain kinds of requests.'],
        ['Counting calls', 'How often was this used?'],
        ['Limits', 'Not more than five tries.'],
      ],
      avoid: [
        'More than three or four. Nobody can follow the order any more.',
        'Keeping a number that must last. It is gone when the program ends.',
      ],
    },
    { t: 'breakit', id: 'wrong-order', title: 'First check, then remember', say: 'It should print 4 and then no: only positive numbers are allowed.' },
    {
      t: 'recap',
      mistakes: [
        ['Putting `@property` below another decorator.', 'The outer one gets a property, not a function, and fails.', '`@property` goes on top.'],
        ['Counting with a plain variable in the wrapper: `calls += 1`.', '`UnboundLocalError`', 'Use `nonlocal calls`, or `wrapper.calls`.'],
      ],
      points: [
        'The lowest is put on first and is innermost.',
        'At a call, the top one runs first.',
        'Each decorated function has its own wrapper with its own memory.',
      ],
    },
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
        { id: 'together', out: ['a\na\nlimit\nlimit\nlimit\n', 'b\nlimit\na\n'], say: 'a and b share one number. It belongs in deco, not outside of everything.' },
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
