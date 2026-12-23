import type { Page } from '@/learn/types'

/*
 * Defining and calling functions: the beats and the words every language
 * shares. Code, outputs and messages are in in/<language>.ts.
 */

export const define: Page = {
  id: 'define',
  title: 'Defining and calling',
  summary: 'Name a piece of work once, then use it by name.',
  blocks: [
    { t: 'viz', algo: 'pl-fn-call', caption: 'A call pushes a frame, does its work, and is replaced by the value it hands back.' },
    { t: 'syntax', id: 'define', title: 'One definition, taken apart' },
    {
      t: 'lab',
      id: 'define',
      title: 'A call inside a call',
      ask: { q: 'What does the second line print?', options: ['4', '8', '16', '25'], answer: 2, miss: ['That is only the inner call.', '2 + 2 + 2 + 2: count again what square does with 4.', '', 'That is the first line.'], why: 'Inside first: square(2) becomes 4. Then square(4) becomes 16.' },
    },
    { t: 'breakit', id: 'define', title: 'Seven squared', say: 'It should print 49.' },
    {
      t: 'make',
      id: 'cube',
      title: 'Write cube',
      task: 'Finish `cube` so it hands back n × n × n. Reading and printing are done for you.',
      tests: [
        { input: '3\n', output: '27\n' },
        { input: '-2\n', output: '-8\n' },
        { input: '0\n', output: '0\n' },
        { input: '10\n', output: '1000\n' },
      ],
      hints: ['Only the line that hands a value back is wrong.', 'square multiplies x by itself once. cube needs one more.', 'Hand back n * n * n.'],
      slips: [
        { id: 'square', out: ['9\n', '4\n', '0\n', '100\n'], say: 'n times n is a square. A cube has one side more.' },
        { id: 'times-three', out: ['9\n', '-6\n', '0\n', '30\n'], say: 'That is three times n: n + n + n. The task multiplies.' },
        { id: 'prints', langs: ['python'], out: ['27\nNone\n', '-8\nNone\n', '0\nNone\n', '1000\nNone\n'], say: 'The number is right, but cube prints it itself. None is what the caller got. Hand the value back instead.' },
        { id: 'logs', langs: ['js'], out: ['27\nundefined\n', '-8\nundefined\n', '0\nundefined\n', '1000\nundefined\n'], say: 'The number is right, but cube prints it itself. undefined is what the caller got. Hand the value back instead.' },
        { id: 'none', langs: ['python'], out: ['None\n', 'None\n', 'None\n', 'None\n'], say: 'None means that nothing came back. The number is worked out, but who hands it over?' },
        { id: 'undefined', langs: ['js'], out: ['undefined\n', 'undefined\n', 'undefined\n', 'undefined\n'], say: 'undefined means that nothing came back. The number is worked out, but who hands it over?' },
      ],
    },
    {
      t: 'bridge',
      id: 'define',
      title: 'The same function elsewhere',
      rows: [
        { id: 'start', name: 'How it starts' },
        { id: 'param', name: 'Type of the parameter' },
        { id: 'result', name: 'Type of the result' },
        { id: 'give', name: 'Handing a value back' },
        { id: 'nothing', name: 'Nothing to hand back' },
      ],
    },
    {
      t: 'deeper',
      title: 'Why functions, and what order they go in',
      blocks: [
        {
          t: 'md',
          md: `A function does three jobs: the work is written once, so a bug is fixed once; the name says what the work is for; and small functions build bigger ones.

An argument is worked out before the call. \`square(2 + 3)\` receives 5 and gives 25. It never sees the \`2 + 3\`.`,
        },
        {
          t: 'only',
          langs: ['c', 'cpp'],
          blocks: [
            { t: 'md', md: 'The compiler reads top to bottom, so a function must be known before the line that calls it. Define it above, or put a **declaration** at the top: `int square(int x);`. Header files are mostly such lines.\n\nLeaving `return` out of a function that promises an `int` is worse than an error: the compiler only warns (`-Wreturn-type`), and the caller may read anything. Always build with `-Wall`.' },
          ],
        },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'A `def` is a line that runs. Until it has run, the name does not exist, so calls at the bottom of the file are safe and a call above the `def` raises `NameError`. Hints such as `x: int` are notes for people and tools; Python does not check them.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'A `function` declaration works in the whole file, even above its own line: it is **hoisted**. An arrow function kept in a `const` is not. It exists only after its line has run.' }] },
        { t: 'only', langs: ['java', 'go', 'rust'], blocks: [{ t: 'md', md: 'The order in the file does not matter: the compiler reads all definitions before it checks any call.' }] },
        {
          t: 'md',
          md: `**Sources.** Kernighan & Ritchie, *The C Programming Language*, ch. 4; Lutz, *Learning Python*, part IV; the C++, Java, Python, JavaScript, Go and Rust references on function definitions.`,
        },
      ],
    },
    { t: 'check', ids: ['fn-def-call', 'fn-def-arg', 'fn-def-void', 'fn-def-c'] },
  ],
}

export const params: Page = {
  id: 'params',
  title: 'Parameters and results',
  summary: 'How values find their way in, and how two come out.',
  blocks: [
    { t: 'viz', algo: 'pl-fn-args', caption: 'The names in the definition are parameters. The values in the call are arguments. Position pairs them.' },
    { t: 'syntax', id: 'params', title: 'A call that brings back two values' },
    {
      t: 'lab',
      id: 'params',
      title: 'Same values, other order',
      ask: { q: 'The second call swaps the arguments. What does it print?', options: ['3 2', '0 5', '5 0', '0 17'], answer: 1, miss: ['That was the first call. Now 5 is shared out in groups of 17.', '', 'The whole groups come first, then what is left.', 'What is left cannot be more than what you had: 5.'], why: '17 does not fit into 5 even once, so the answer is 0 and all 5 are left over.' },
    },
    { t: 'breakit', id: 'params', title: 'Seventeen in fives', say: 'How often does 5 fit into 17? It should print 3.' },
    { t: 'arrange', id: 'minutes', title: 'Seconds into minutes', goal: '130 seconds are 2 minutes and 10 seconds. The program should print 2 10.' },
    {
      t: 'make',
      id: 'order',
      title: 'Smaller first',
      task: 'Finish `order` so it hands back the smaller number, then the larger.',
      tests: [
        { input: '9 4\n', output: '4 9\n' },
        { input: '4 9\n', output: '4 9\n' },
        { input: '-1 -5\n', output: '-5 -1\n' },
        { input: '7 7\n', output: '7 7\n' },
      ],
      hints: ['There are two cases: a is smaller, or it is not.', 'Test a < b and hand back a then b.', 'Otherwise hand back b then a.'],
      slips: [
        { id: 'as-given', out: ['9 4\n', '4 9\n', '-1 -5\n', '7 7\n'], say: 'The numbers come back as they went in. When must they change places?' },
        { id: 'always-swaps', out: ['4 9\n', '9 4\n', '-5 -1\n', '7 7\n'], say: 'Now 4 9 comes back as 9 4. They were in order already.' },
        { id: 'sign', out: ['4 9\n', '4 9\n', '-1 -5\n', '7 7\n'], say: 'Only the pair below zero is wrong. Which is smaller, -5 or -1?' },
      ],
    },
    {
      t: 'bridge',
      id: 'params',
      title: 'Two results elsewhere',
      rows: [
        { id: 'two', name: 'Handing two back' },
        { id: 'apart', name: 'Taking them apart' },
        { id: 'names', name: 'Arguments by name' },
      ],
    },
    {
      t: 'deeper',
      title: 'When order is easy to get wrong',
      blocks: [
        { t: 'md', md: 'Two parameters of the same type are the risky pair: `minus(a, b)` and `minus(b, a)` both compile. Names that say the role (`from`, `to`) and few parameters are the best protection.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'A **keyword argument** matches by name: `divide(size=5, total=17)`. A lone `*` in the definition forces it: with `def move(x, *, speed):` the call must say `speed=`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'JavaScript never counts arguments: missing ones are `undefined`, extra ones are ignored. For names at the call, take one object: `function divide({ total, size })`.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'The order in which arguments are worked out is not fixed. In `f(next(), next())` either call may come first, so never rely on it.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Several results are part of the language, not a packed pair. The most common use is a result and an error: `n, err := strconv.Atoi(text)`. A result you do not want goes to `_`.' }] },
        { t: 'only', langs: ['java', 'rust'], blocks: [{ t: 'md', md: 'When the two results mean different things, a small named type reads better at the call than first and second: a `record` in Java, a `struct` in Rust.' }] },
        { t: 'md', md: '**Sources.** Bloch, *Effective Java*, items 51 and 52; Donovan & Kernighan, *The Go Programming Language*, §5.3; Klabnik & Nichols, *The Rust Programming Language*, ch. 3.' },
      ],
    },
    { t: 'check', ids: ['fn-par-words', 'fn-par-order', 'fn-par-names', 'fn-par-two'] },
  ],
}

export const callStack: Page = {
  id: 'stack',
  title: 'The call stack',
  summary: 'Who waits for whom, and why each call has its own variables.',
  blocks: [
    { t: 'viz', algo: 'pl-fn-stack', caption: 'Every call gets its own frame on top. The one below waits until it is gone.' },
    { t: 'syntax', id: 'stack', title: 'The line where a function waits' },
    {
      t: 'lab',
      id: 'stack',
      title: 'Three variables called x',
      ask: { q: 'What does the last line print?', options: ['main: 3 32', 'main: 1 32', 'main: 1 30', 'main: 2 32'], answer: 1, miss: ['b changed its own x, not this one. The x of the program is still 1.', '', 'That leaves out what b added.', 'a has an x of its own. This line prints the outer one.'], why: 'Each frame has its own x. Nothing done in a or b can change the x of the last line, which is still 1.' },
    },
    { t: 'arrange', id: 'sum', title: 'Build a function from another', goal: 'Put the lines in order so the program prints 25.' },
    {
      t: 'make',
      id: 'four',
      title: 'The largest of four',
      task: 'Print the largest of four numbers. `max2` is ready: build `max4` only out of calls to it.',
      tests: [
        { input: '3 9 4 1\n', output: '9\n' },
        { input: '1 2 3 8\n', output: '8\n' },
        { input: '-5 -9 -2 -7\n', output: '-2\n' },
      ],
      hints: ['max2 can take what another max2 hands back.', 'Find the larger of a and b, and the larger of c and d.', 'Hand back max2(max2(a, b), max2(c, d)).'],
      slips: [
        { id: 'first-two', out: ['9\n', '2\n', '-5\n'], say: 'Only the first two numbers were compared. Who looks at the others?' },
        { id: 'first-three', out: ['9\n', '3\n', '-2\n'], say: 'The fourth number has not been looked at yet.' },
        { id: 'last-two', out: ['4\n', '8\n', '-2\n'], say: 'Only the last two numbers were compared. Who looks at the first two?' },
      ],
    },
    {
      t: 'deeper',
      title: 'Where you will meet the stack',
      blocks: [
        {
          t: 'md',
          md: `- **Error traces.** A crash report lists the calls that were waiting: how the program got there, not only where it stopped.
- **The debugger.** Pause a program and it shows the same frames, each with its own variables.
- **Its size.** The stack is limited, often to a few megabytes. Calls that never return fill it: a stack overflow, which the recursion stop draws.

**Sources.** Bryant & O'Hallaron, *Computer Systems: A Programmer's Perspective*, §3.7; Nystrom, *Crafting Interpreters*, ch. 24.`,
        },
      ],
    },
    { t: 'check', ids: ['fn-stk-order', 'fn-stk-locals', 'fn-stk-top', 'fn-stk-trace'] },
  ],
}

export const overloading: Page = {
  id: 'overloading',
  title: 'One name, two functions',
  summary: 'What happens when two functions share a name.',
  blocks: [
    { t: 'viz', algo: 'pl-fn-overload', caption: 'The same idea has three endings: the arguments choose, the newer one wins, or the compiler refuses.' },
    { t: 'syntax', id: 'overloading', title: 'Two areas, side by side' },
    {
      t: 'lab',
      id: 'overloading',
      title: 'A square and a circle',
      ask: { q: 'The square has side 4, the circle radius 4.0. What is the first line?', options: ['16', '50.27', '8', '16.00'], answer: 0, miss: ['', 'That is the circle, and it comes second.', '4 × 2 is not the area. A square is side times side.', 'A whole number goes in, and a whole number comes out.'], why: 'The square runs first: 4 × 4 = 16. The circle has its own function and its own sum.' },
    },
    { t: 'breakit', id: 'overloading', title: 'More than one area', say: 'The square has side 4, so the first line should be 16.' },
    {
      t: 'make',
      id: 'area',
      title: 'One number or two',
      task: 'Two numbers are the sides of a rectangle. One number is the side of a square. Print the area. The square is not right yet.',
      tests: [
        { input: '4\n', output: '16\n' },
        { input: '3 5\n', output: '15\n' },
        { input: '10\n', output: '100\n' },
      ],
      hints: ['Only the function with one number is wrong.', 'A square is a rectangle with two equal sides.', 'Call the rectangle\'s function with the side twice.'],
      slips: [
        { id: 'side', out: ['4\n', '15\n', '10\n'], say: 'The side comes back, not the area.' },
        { id: 'around', out: ['16\n', '15\n', '40\n'], say: '4 times the side is the way around the square. For side 4 that happens to be 16 too.' },
        { id: 'twice', out: ['8\n', '15\n', '20\n'], say: 'For side 4 you get 8: that is 4 and 4 added. How many small squares lie in it?' },
      ],
    },
    {
      t: 'bridge',
      id: 'overloading',
      title: 'Two areas elsewhere',
      rows: [
        { id: 'twice', name: 'The name area, used twice' },
        { id: 'names', name: 'What people write' },
      ],
    },
    {
      t: 'deeper',
      title: 'How a version is chosen',
      blocks: [
        { t: 'md', md: 'Using one name for several parameter lists is called **overloading**. The compiler keeps the versions with the right number of parameters, then those each argument can be passed to, then takes the closest match. The type of the result plays no part, because the call looks the same either way.' },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java widens (`int` to `long` to `double`) but never narrows. So `area(7L)` calls `area(double)`: a `long` does not fit an `int`. Try `7L` in the animation.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'C++ converts numbers in both directions, and one conversion is as good as another. So `area(7L)` is **ambiguous**: `long` to `int` and `long` to `double` tie, and the compiler refuses. Try `7L` in the animation.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'C11 can choose by type with `_Generic`, inside a macro. That is how `<tgmath.h>` makes one `sqrt` work for every floating type.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A **trait** gives several types a method with one name, each with its own body. The type before the dot chooses, not the argument list.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'The Go authors left overloading out on purpose, to keep calls easy to read. Methods on different types may share a name, because the type before the dot tells them apart.' }] },
        { t: 'only', langs: ['python', 'js'], blocks: [{ t: 'md', md: 'One function can look at what it was given and act on it, or use a default for what is missing. That is the next page.' }] },
        { t: 'md', md: '**Sources.** The Java Language Specification, §15.12; the C++ draft, [over.match]; the Go FAQ, "Why does Go not support overloading of methods and operators?"' },
      ],
    },
    { t: 'check', ids: ['fn-ovl-which', 'fn-ovl-langs', 'fn-ovl-return'] },
  ],
}

export const defaultsPage: Page = {
  id: 'defaults',
  title: 'Default arguments',
  summary: 'A value to use when the caller leaves one out.',
  blocks: [
    { t: 'viz', algo: 'pl-fn-default', caption: 'Leave an argument out and a value chosen in advance takes its place.' },
    { t: 'syntax', id: 'defaults', title: 'Where the default is written' },
    {
      t: 'lab',
      id: 'defaults',
      title: 'Hello by default',
      ask: { q: 'What does the first line print?', options: ['Asha', 'Hello Asha', 'Namaste Asha', 'An error'], answer: 1, miss: ['A greeting is always printed in front of the name.', '', 'That greeting was chosen for the other call.', 'Leaving a value out is allowed here: there is one to fall back on.'], why: 'No greeting was chosen for Asha, so the default, Hello, is used.' },
    },
    { t: 'breakit', id: 'defaults', title: 'Nothing chosen', say: 'Where nothing is chosen, the usual value should step in.' },
    {
      t: 'make',
      id: 'total',
      title: 'Price with tax',
      task: 'Add tax to a whole-number price. If no percent is given, use 18. Drop any fraction.',
      tests: [
        { input: '100\n', output: '118\n' },
        { input: '100 5\n', output: '105\n' },
        { input: '200 0\n', output: '200\n' },
        { input: '50\n', output: '59\n' },
      ],
      hints: ['The tax is price × percent ÷ 100.', 'Use 18 only when no percent came in.', 'A percent of 0 was given on purpose. It is not missing.'],
      slips: [
        { id: 'rupees', out: ['118\n', '105\n', '200\n', '68\n'], say: 'You add 18 rupees, not 18 percent. For a price of 100 that looks the same.' },
        { id: 'tax-only', out: ['18\n', '5\n', '0\n', '9\n'], say: 'That is the tax. The customer pays the price as well.' },
        { id: 'zero', langs: ['python', 'js'], out: ['118\n', '105\n', '236\n', '59\n'], say: 'A percent of 0 turned into 18. `or` and `||` take 0 for nothing.' },
        { id: 'decimal', langs: ['python'], out: ['118.0\n', '105.0\n', '200.0\n', '59.0\n'], say: 'Every price has a .0 behind it. In Python `/` always gives a decimal number.' },
        { id: 'early', out: ['118\n', '105\n', '200\n', '50\n'], say: 'The price of 50 pays no tax at all. When you divide first, the fraction is dropped too early.' },
      ],
    },
    {
      t: 'bridge',
      id: 'defaults',
      title: 'Leaving arguments out elsewhere',
      rows: [
        { id: 'value', name: 'A default value' },
        { id: 'list', name: 'An empty list as the default' },
        { id: 'rest', name: 'Any number of arguments' },
      ],
    },
    {
      t: 'deeper',
      title: 'When the default is worked out',
      blocks: [
        { t: 'md', md: 'Arguments fill parameters from the left, so a missing one can only be at the end. That is why parameters with defaults come last.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python works a default out **once**, when the `def` runs, and keeps that one object. For numbers and text it makes no difference. A list or dictionary is shared by every call, so write `bag=None` and make the list inside.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'JavaScript works a default out again at every call, so `bag = []` is a new list each time. Only `undefined` brings the default in; `null` and `0` count as given.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'The default is put in at the call, by the compiler. It belongs in the declaration (the header), once, not again in the definition.' }] },
        { t: 'only', langs: ['java', 'c', 'go'], blocks: [{ t: 'md', md: 'Keep the real work in the full version and let the short one only call it. Then there is one place to fix a bug.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'For many optional settings, Rust programs use a struct with `Default`: `Settings { colour: true, ..Default::default() }` changes one and keeps the rest.' }] },
        { t: 'md', md: '**Sources.** The Python tutorial, §4.9.1; MDN, "Default parameters"; Stroustrup, *The C++ Programming Language*, 4th ed., §12.2.' },
      ],
    },
    { t: 'check', ids: ['fn-dflt-out', 'fn-dflt-zero', 'fn-dflt-order', 'fn-dflt-how'] },
  ],
}
