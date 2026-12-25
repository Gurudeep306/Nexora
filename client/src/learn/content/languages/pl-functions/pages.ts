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
    {
      t: 'opening',
      title: 'What this part is for',
      points: [
        ['list', 'What you can do already', 'Choose with `if`, and repeat with a loop. All of it stands in one long program.'],
        ['question', 'What is missing', 'A long program is hard to read, and the same lines come back in many places. You want to build it from **parts**.'],
        ['puzzle', 'A part with a name', 'Something goes in, something comes back. You use it by its name and need not look inside.'],
        ['lock', 'A part keeps to itself', 'What it writes down for its own work can’t be spoiled by the others.'],
        ['layers', 'Parts made of parts', 'One can use another, use itself on a smaller problem, or be handed over like a number.'],
      ],
      stops: [
        ['Defining and calling functions', 'You can give a piece of work a name, hand values in and get an answer back.'],
        ['Scope and lifetime', 'You can say where a name may be used, and how long its value stays.'],
        ['Copies and references', 'You can tell whether a call may change what you hand over.'],
        ['Recursion', 'You can solve a problem with a smaller one of the same kind.'],
        ['Functions as values', 'You can hand a piece of work to somebody else’s work.'],
      ],
    },
    {
      t: 'start',
      title: 'Why functions exist',
      scene: 'A tile shop hears one question all day: a square room, so many metres a side. How many square metres of tiles?',
      before: 'Without functions, the sum is written out again wherever it is needed.',
      trouble: 'Ten places are ten chances to slip. And when the rule changes, you have to find all ten.',
      idea: 'Write the work **once** and give it a name. Use the name: the work runs, and the answer comes back.',
      like: [
        ['tag', 'The job: area of a square', 'the **name** of the function'],
        ['message', '“4 metres a side”', 'the **argument**, 4'],
        ['calculator', 'Someone works it out', 'the **body**'],
        ['receipt', '“16”', 'the value handed back'],
      ],
      terms: [
        ['Define', 'Write the function down. Nothing runs yet.'],
        ['Call', 'Use its name with brackets: `square(4)`. Now the body runs.'],
        ['Return', 'Hand a value back to the place of the call.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-story-tiles', caption: 'Two customers, one card on the wall. Try other rooms.' },
    {
      t: 'reason',
      steps: [
        ['What do I do when a customer says “4 metres”?', 'I multiply 4 by 4. For 6 metres I multiply 6 by 6. The numbers change, the way of working does not.'],
        ['What stays the same, and what is different?', 'The same: a side times itself. Different: only the side. So that one thing must come from outside.'],
        ['Can I write the work down before I know the side?', 'Yes, with a name that stands for whatever comes in. I write x times x, and x is filled in later.'],
        ['How do I use it without reading it again?', 'I give the whole piece of work a name too. Then I only say that name, and the side.'],
        ['Where should the answer go?', 'Back to whoever asked. One prints it, another adds two rooms together. The work need not know which.'],
        ['What do I call this?', 'Work with a name, something that goes in and something that comes back: a **function**.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-call', caption: 'A call pushes a frame, does its work, and is replaced by the value it hands back.' },
    { t: 'syntax', id: 'define', title: 'One definition, taken apart' },
    {
      t: 'recipe',
      title: 'How to write one, and why each step is there',
      steps: [
        ['Give it a name that says what comes back: `square`.', 'The call can then be read without looking inside.'],
        [
          { any: 'List in brackets what it needs from outside, each with its type.', python: 'List in brackets what it needs from outside.', js: 'List in brackets what it needs from outside.' },
          'The body then works for every value, not only for one.',
        ],
        ['Write the work in the body.', 'It waits there until somebody calls.'],
        [
          { any: 'Hand the result back with `return`.', rust: 'Put the result last, without a semicolon.' },
          { any: 'The caller can only use what is handed back.', rust: 'That last value is what the caller gets.' },
        ],
        ['Call it, and use what comes back.', 'A result that nobody stores or prints is lost.'],
      ],
    },
    {
      t: 'lab',
      id: 'define',
      title: 'A call inside a call',
      ask: { q: 'What does the second line print?', options: ['4', '8', '16', '25'], answer: 2, miss: ['That is only the inner call.', '2 + 2 + 2 + 2: count again what square does with 4.', '', 'That is the first line.'], why: 'Inside first: square(2) becomes 4. Then square(4) becomes 16.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Follow every call, and what comes back from it.',
      lab: 'define',
      rows: [
        { do: 'The first line needs `square(3)`. The body runs with x = 3 and hands back 9.', now: { x: '3' } },
        { do: 'It also needs `square(4)`. The same body runs with x = 4 and hands back 16.', now: { x: '4' } },
        { do: 'Both calls are now numbers: 9 + 16. Print the sum.', out: '25' },
        { do: 'In the second line the inner call goes first: `square(2)` hands back 4.', now: { x: '2' } },
        { do: 'That 4 goes into the outer call, which hands back 16. Print it.', now: { x: '4' }, out: '16' },
        { do: '`rule(5)` draws its line itself and hands nothing back.', now: { width: '5' }, out: '-----' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Rupees into paise',
          ask: 'A machine wants every price in paise. What does the function need, and what does it hand back for 45 rupees?',
          work: ['It needs one thing from outside: the rupees.', 'The work is always the same: times 100.', 'For 45 the body works out 45 × 100.'],
          answer: '4500. For any other price it is the same function and another number.',
        },
        {
          title: 'Two gardens',
          ask: 'One garden is 3 by 3 metres, the other 5 by 5. How much grass do they need together, using `square`?',
          work: ['Two calls: `square(3)` and `square(5)`.', 'The first comes back as 9, the second as 25.', 'The line now reads 9 + 25.'],
          answer: '34 square metres. Had `square` only printed its answers, there would be nothing to add.',
        },
        {
          title: 'Zero, and below zero',
          ask: 'The animation adds the squares of a and b. What is y for 0 and −2?',
          algo: 'pl-fn-call',
          input: { a: '0', b: '-2' },
          answer: '4. The body was written once, and it is right for these numbers too: −2 × −2 is 4.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The same work in many places', 'Tax for the basket, the bill and the refund: one function, three calls.'],
        ['A long program', 'Named parts can be read and tested one at a time.'],
        ['Work that somebody else has done', 'You call a square root without seeing how it works.'],
      ],
      avoid: ['The work is one short, clear line, used once. A name would only send the reader elsewhere.'],
    },
    { t: 'breakit', id: 'define', title: 'Seven squared', say: 'It should print 49.' },
    {
      t: 'recap',
      mistakes: [
        ['Printing the result inside instead of handing it back.', 'You see the number, but `square(3) + square(4)` has nothing to add.', 'Hand it back, and let the caller print.'],
        ['Writing the function and never calling it.', { any: 'Nothing happens, and nothing complains.', rust: 'Nothing happens. The compiler only warns: `never used`.' }, 'Defining only prepares the work. Call it.'],
      ],
      points: [
        'Define once, call as often as you like.',
        'After the call, the value that came back stands in its place.',
        'An inner call goes first.',
        'Printing shows a value to people. Returning gives it to the program.',
      ],
    },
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
    { t: 'check', ids: ['fn-def-call', 'fn-def-arg', 'fn-def-void', 'fn-def-c'] },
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
  ],
}

export const params: Page = {
  id: 'params',
  title: 'Parameters and results',
  summary: 'How values find their way in, and how two come out.',
  blocks: [
    {
      t: 'start',
      title: 'Values in, results out',
      scene: 'You pack 17 laddus into boxes of 5. How many boxes are full, and how many laddus are left over?',
      before: 'You could write two functions: one for the full boxes, one for what is left over.',
      trouble: 'Both share out the same laddus. One day the box size is changed in one call, and the two answers no longer fit together.',
      idea: 'Hand the values over **in a fixed order**, and let one call bring back **both answers**.',
      like: [
        ['food', '17 laddus', 'the first argument, for `total`'],
        ['box', '5 in each box', 'the second argument, for `size`'],
        ['boxes', '3 full boxes', 'the first result'],
        ['hand', '2 left over', 'the second result'],
      ],
      terms: [
        ['Parameter', 'A name in the definition, such as `total`.'],
        ['Argument', 'A value in the call, such as 17.'],
        ['Remainder', 'What is left when you share out evenly.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-story-laddus', caption: 'One job, and at the end two answers lie on the table.' },
    {
      t: 'reason',
      steps: [
        ['What does the answer depend on?', 'On two numbers: how many laddus there are, and how many go into one box. Both must come from outside.'],
        ['How does the work know which number is which?', 'It sees only 17 and 5, no laddus and no boxes. So we agree on an order: first how many there are, then the box size.'],
        ['What do I know when no more box can be filled?', 'Two things at once. The full boxes stand there, and the rest lies in front of me.'],
        ['May I throw one of the two away?', 'Then somebody who wants it has to share out all the laddus again. It is already there, so I hand it over too.'],
        ['How do I say that in a program?', 'Values go in, paired by their place with **parameters**. **Two results** come back together from one call.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-args', caption: 'The names in the definition are parameters. The values in the call are arguments. Position pairs them.' },
    { t: 'syntax', id: 'params', title: 'A call that brings back two values' },
    {
      t: 'recipe',
      title: 'How to pass values, and why this way',
      steps: [
        ['Name each parameter after its job: `total`, `size`.', 'Two plain numbers are easily mixed up. The names say which is which.'],
        ['Put the arguments in the same order as the parameters.', 'Position pairs them: first to first, second to second.'],
        [
          { any: 'Hand both results back together.', c: 'Put both results into a small struct and hand that back.', java: 'Put both results into a small record and hand that back.' },
          { any: 'Both come from the same division, so one call is enough.' },
        ],
        [
          { any: 'At the call, give each result its own name.', c: 'At the call, take each result out by its name: `p.q`, `p.r`.', java: 'At the call, take each result out by its name: `p.q()`, `p.r()`.' },
          { any: 'They come back in the order in which the function wrote them.', c: 'The name says which one you mean.', java: 'The name says which one you mean.' },
        ],
      ],
    },
    {
      t: 'worked',
      title: 'Other numbers, step by step',
      goal: '23 laddus in boxes of 4. How many full boxes, and how many left over?',
      algo: 'pl-fn-args',
      input: { a: '23', b: '4' },
    },
    {
      t: 'lab',
      id: 'params',
      title: 'Same values, other order',
      ask: { q: 'The second call swaps the arguments. What does it print?', options: ['3 2', '0 5', '5 0', '0 17'], answer: 1, miss: ['That was the first call. Now 5 is shared out in groups of 17.', '', 'The whole groups come first, then what is left.', 'What is left cannot be more than what you had: 5.'], why: '17 does not fit into 5 even once, so the answer is 0 and all 5 are left over.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Days into weeks',
          ask: 'The holidays last 45 days. How many full weeks is that, and how many days more?',
          work: ['The first argument is what you share out: 45.', 'The second is the size of a group: 7.', '7 goes into 45 six times, because 6 × 7 is 42.', '45 − 42 leaves 3.'],
          answer: '6 weeks and 3 days. It is the function for the laddus, with other numbers.',
        },
        {
          title: 'Pens for a 50 rupee note',
          ask: 'A pen costs 12 rupees. How many can you buy with 50, and what do you get back?',
          work: ['What you have comes first: 50. What one pen takes comes second: 12.', '4 pens cost 48. A fifth would be too much.', '50 − 48 is what you get back.'],
          answer: '4 pens and 2 rupees.',
        },
        {
          title: 'Nothing to pack',
          ask: 'All laddus are sold: 0 of them, and boxes of 6. What comes back?',
          algo: 'pl-fn-args',
          input: { a: '0', b: '6' },
          answer: '0 and 0. No full box, nothing left over, and no special case to write.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['One piece of work, two answers', '135 minutes are 2 hours and 15 minutes.'],
        ['An answer, and whether there is one', 'Looking up a name can bring back the number and a yes or no: found or not.'],
        ['The same work with other values', 'Price, pieces, discount: the values change, the function stays.'],
      ],
      avoid: ['The two results have nothing to do with each other: write two functions.', 'You need five or six parameters: the function probably does more than one job.'],
    },
    { t: 'breakit', id: 'params', title: 'Seventeen in fives', say: 'How often does 5 fit into 17? It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Swapping two arguments of the same type.', 'No error, only a wrong answer: 5 laddus in boxes of 17 fill no box.', { any: 'Compare the call with the definition, place by place.', python: 'Compare the call with the definition, or use the names: `divide(total=17, size=5)`.' }],
        ['Sharing out into groups of 0.', { any: 'The program stops with an error.', c: 'Anything may happen. Usually the program is stopped.', cpp: 'Anything may happen. Usually the program is stopped.', js: 'No error: the remainder is `NaN`, not a number.' }, 'Test the size before you divide.'],
      ],
      points: [
        'Parameters are names in the definition. Arguments are values in the call.',
        'Position pairs them.',
        'One call can bring back two results.',
        'The same values in another order give another answer.',
      ],
    },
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
    { t: 'check', ids: ['fn-par-words', 'fn-par-order', 'fn-par-names', 'fn-par-two'] },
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
  ],
}

export const callStack: Page = {
  id: 'stack',
  title: 'The call stack',
  summary: 'Who waits for whom, and why each call has its own variables.',
  blocks: [
    {
      t: 'start',
      title: 'Who waits for whom',
      scene: 'You are writing a letter when the phone rings. The caller asks for a date, so you open your calendar. Then back to the phone, then back to the letter.',
      before: 'Suppose all functions shared one sheet of paper for their numbers.',
      trouble: 'The function you call would write over your numbers. And when it is done, nobody knows where to go on.',
      idea: 'A function that calls another one **waits**. It keeps its place and its own variables, and goes on when the other is done.',
      like: [
        ['pencil', 'The letter, half written', 'the first function, waiting'],
        ['phone', 'The phone call', 'the function it called, waiting too'],
        ['calendar', 'The look into the calendar', 'the newest call, the only one that runs'],
      ],
      terms: [
        ['Frame', 'The place where one call keeps its variables, and where it has to go on.'],
        ['Stack', 'A pile. What was put on last is taken off first.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-story-letter', caption: 'Only the thing on top can be worked on. Try more interruptions.' },
    {
      t: 'reason',
      steps: [
        ['I stop in the middle of a letter. What must I not lose?', 'What I have written so far, and the place where I stopped.'],
        ['The phone call is interrupted too. Does it need the same?', 'Yes. It has things of its own and its own place to go on. So every job that was started gets a sheet for itself.'],
        ['Which job can I work on now?', 'Only the newest. The phone call waits for the date, and the letter waits for the phone call.'],
        ['In which order are they finished?', 'The last one started is finished first. Then the one below it goes on.'],
        ['What does that remind me of?', 'Of a pile: put on top, take from the top. The pile of calls is the **call stack**, and each sheet in it is a **frame**.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-stack', caption: 'Every call gets its own frame on top. The one below waits until it is gone.' },
    { t: 'syntax', id: 'stack', title: 'The line where a function waits' },
    {
      t: 'recipe',
      title: 'How to follow calls on paper',
      steps: [
        ['Write down where the program starts, with its variables.', 'That is the lowest frame. It leaves last.'],
        ['For each call, put a new frame on top.', 'It has its own variables, even when the names are the same.'],
        ['Follow only the frame on top.', 'All the others are waiting.'],
        ['At the return, cross that frame out and hand its value down.', 'The function below goes on exactly where it stopped.'],
      ],
    },
    {
      t: 'lab',
      id: 'stack',
      title: 'Three variables called x',
      ask: { q: 'What does the last line print?', options: ['main: 3 32', 'main: 1 32', 'main: 1 30', 'main: 2 32'], answer: 1, miss: ['b changed its own x, not this one. The x of the program is still 1.', '', 'That leaves out what b added.', 'a has an x of its own. This line prints the outer one.'], why: 'Each frame has its own x. Nothing done in a or b can change the x of the last line, which is still 1.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Three functions, three variables called x. Follow the frame on top.',
      lab: 'stack',
      rows: [
        { do: 'The program sets its x to 1 and calls a. Now it waits.', now: { x: '1' } },
        { do: 'a gets a frame with an x of its own: 2. It calls b, and waits too.', now: { x: '2' } },
        { do: 'b has its own x as well: 3. It hands back 3 × 10, and its frame is gone.', now: { x: '3' } },
        { do: 'a goes on. Its x is still 2, and got is 30.', now: { x: '2', got: '30' }, out: 'a: 2 30' },
        { do: 'a hands back 2 + 30. The program goes on, and its x is still 1.', now: { x: '1', got: '32' }, out: 'main: 1 32' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Cooking dal',
          ask: 'You cook dal. For it you must chop an onion, and for that you must sharpen the knife. Which job is finished first?',
          work: ['The dal is started first, and waits for the onion.', 'The onion is started, and waits for the knife.', 'The knife waits for nothing, so it is finished first.', 'Then the onion can be chopped, and then the dal goes on.'],
          answer: 'Knife, onion, dal. The first one started is the last one finished.',
        },
        {
          title: 'One after the other',
          ask: 'a calls b. When b is done, a calls c. How many frames lie on the pile at most, counting a?',
          work: ['Only a: 1 frame.', 'b on top: 2 frames. b is done: 1 again.', 'c on top: 2 frames. It lies where b lay before.'],
          answer: '2. Calls one after the other don’t pile up. Only a call inside a call does.',
        },
        {
          title: 'Three equal numbers',
          ask: 'The animation gets 7, 7 and 7. How often is max2 called, and what comes back?',
          algo: 'pl-fn-stack',
          input: { abc: '7 7 7' },
          answer: 'Twice, as always, and 7 comes back. For equal numbers either one is the largest.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading a crash report', 'It lists the calls that were waiting: how the program got there, not only where it stopped.'],
        ['Pausing a program in a debugger', 'It shows the same frames, each with its own variables.'],
        ['Building big work from small', '`max3` calls `max2` twice, and their numbers never get mixed up.'],
      ],
      avoid: ['You only want to know what a call gives you. Trust the function, and open it when the answer is wrong.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Expecting a call to change your variable of the same name.', 'Your x is still 1, whatever a and b did with theirs.', 'Hand the value back, and store it.'],
        ['Thinking that the caller goes on in the meantime.', 'You look for its output too early.', 'The line after the call runs only when the call is over.'],
      ],
      points: [
        'Every call gets a frame of its own.',
        'Only the frame on top runs. The others wait.',
        'The last one called is the first one done.',
        'The same name in two frames means two variables.',
      ],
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
    { t: 'check', ids: ['fn-stk-order', 'fn-stk-locals', 'fn-stk-top', 'fn-stk-trace'] },
    {
      t: 'deeper',
      title: 'How large is the stack?',
      blocks: [
        {
          t: 'md',
          md: `The stack is limited, often to a few megabytes. Calls that never return fill it: a stack overflow, which the recursion stop draws.

**Sources.** Bryant & O'Hallaron, *Computer Systems: A Programmer's Perspective*, §3.7; Nystrom, *Crafting Interpreters*, ch. 24.`,
        },
      ],
    },
  ],
}

export const overloading: Page = {
  id: 'overloading',
  title: 'One name, two functions',
  summary: 'What happens when two functions share a name.',
  blocks: [
    {
      t: 'start',
      title: 'One question, two sums',
      scene: '“How many tiles do I need?” For a square room one number is enough. A long room needs two: length and width.',
      before: { any: 'You could call both functions `area`, because both answer the same question.', java: 'If one name could mean only one function, you would write `areaSquare`, `areaRect` and `areaCircle`.', cpp: 'If one name could mean only one function, you would write `areaSquare`, `areaRect` and `areaCircle`.' },
      trouble: { any: 'Then what does `area(4)` mean? Somebody has to guess, and a wrong guess is a wrong number of tiles.', java: 'One question now has three names. Whoever asks must remember which name goes with which numbers.', cpp: 'One question now has three names. Whoever asks must remember which name goes with which numbers.' },
      idea: {
        any: 'A name belongs to **one** function. The compiler refuses a second one, so give each its own name.',
        java: 'Both may be called `area`. The compiler looks at **what you give it** and picks the one that fits.',
        cpp: 'Both may be called `area`. The compiler looks at **what you give it** and picks the one that fits.',
        python: 'A name leads to **one** function. A second `area` takes the name away from the first, so give each its own name.',
        js: 'A name leads to **one** function. A second `area` takes the name away from the first, so give each its own name.',
      },
      like: [
        ['square', 'A square room: one side', 'a function with **one** parameter'],
        ['ruler', 'A long room: two sides', 'a function with **two** parameters'],
        ['tag', 'Which sum is it?', { any: 'the **name** decides', java: 'the **arguments** decide', cpp: 'the **arguments** decide' }],
      ],
      terms: [['Overloading', { any: 'Several functions with one name, told apart by what they are given. Your language does without it.', java: 'Several functions with one name, told apart by what they are given.', cpp: 'Several functions with one name, told apart by what they are given.' }]],
    },
    { t: 'viz', algo: 'pl-fn-story-rooms', caption: 'The numbers you are given already say which sum it is. Try a room with one number.' },
    {
      t: 'reason',
      steps: [
        ['What do all these customers ask?', 'The same thing: how many tiles. Only the shape of the room is different.'],
        ['What do they give me?', 'For a square room one number, for a long room two. So the two cases don’t even start alike.'],
        ['Is it the same work?', 'No. Once a side times itself, once length times width. Two pieces of work, so two functions.'],
        ['How can a call show which one it means?', { any: 'By the name, or by what stands in the brackets. This language looks only at the name.', java: 'By the name, or by what stands in the brackets. Java can look at the brackets.', cpp: 'By the name, or by what stands in the brackets. C++ can look at the brackets.' }],
        ['So what do I call them?', { any: 'Two names that say the difference. One name for several functions is called **overloading**, and this language does without it.', java: 'Both `area`. One name for several functions, told apart by the arguments: that is **overloading**.', cpp: 'Both `area`. One name for several functions, told apart by the arguments: that is **overloading**.' }],
      ],
    },
    { t: 'viz', algo: 'pl-fn-overload', caption: 'The same idea has three endings: the arguments choose, the newer one wins, or the compiler refuses.' },
    { t: 'syntax', id: 'overloading', title: 'Two areas, side by side' },
    {
      t: 'recipe',
      title: 'How to keep two versions apart',
      steps: [
        ['Write down what each version is given.', { any: 'That is the difference between them, so the names should say it.', java: 'Only that tells them apart. The type of the result doesn’t.', cpp: 'Only that tells them apart. The type of the result doesn’t.' }],
        [
          { any: 'Give each its own name: `area_square`, `area_rect`.', js: 'Give each its own name: `areaSquare`, `areaRect`.', go: 'Give each its own name: `areaSquare`, `areaRect`.', java: 'Give both the same name.', cpp: 'Give both the same name.' },
          { any: 'A reader sees at the call which sum it is.', java: 'They answer the same question.', cpp: 'They answer the same question.' },
        ],
        ['Let one version call the other where you can.', 'A square is a rectangle with two equal sides, so the sum is written once.'],
        [
          { any: 'Call the one you mean.', java: 'Call it, and check which one ran.', cpp: 'Call it, and check which one ran.' },
          { any: 'Nothing is chosen for you.', java: '4 and 4.0 can lead to different functions.', cpp: '4 and 4.0 can lead to different functions.' },
        ],
      ],
    },
    {
      t: 'lab',
      id: 'overloading',
      title: 'A square and a circle',
      ask: { q: 'The square has side 4, the circle radius 4.0. What is the first line?', options: ['16', '50.27', '8', '16.00'], answer: 0, miss: ['', 'That is the circle, and it comes second.', '4 × 2 is not the area. A square is side times side.', 'A whole number goes in, and a whole number comes out.'], why: 'The square runs first: 4 × 4 = 16. The circle has its own function and its own sum.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'The square has side 4, the circle radius 4.0. Two calls, two functions.',
      lab: 'overloading',
      rows: [
        { do: { any: 'The first call names the square. Its parameter side becomes 4.', java: '4 is a whole number, so the version with a whole number runs. side becomes 4.', cpp: '4 is a whole number, so the version with a whole number runs. side becomes 4.' }, now: { side: '4' } },
        { do: 'It hands back 4 × 4. Print it.', out: '16' },
        { do: { any: 'The second call names the circle. Its parameter r becomes 4.0.', java: '4.0 is a decimal number, so the other version runs. r becomes 4.0.', cpp: '4.0 is a decimal number, so the other version runs. r becomes 4.0.' }, now: { r: '4.0' } },
        { do: 'It hands back π × 4.0 × 4.0, about 50.265. Print two digits after the point.', out: '50.27' },
      ],
    },
    {
      t: 'only',
      langs: ['cpp', 'java', 'python', 'js'],
      blocks: [
        {
          t: 'tries',
          items: [
            {
              title: 'A taxi by day and at night',
              ask: 'A taxi costs 20 rupees a kilometre, and at night 50 more. What do 8 km cost by day, and at night?',
              work: ['By day the function is given the kilometres. At night it is given the kilometres and the extra charge.', 'The night fare is the day fare plus the extra. So one version can call the other.', 'By day: 8 × 20 = 160. At night: 160 + 50.'],
              answer: { any: '160 and 210. Two functions need two names here, one for the day and one for the night.', java: '160 and 210. Both can be called `fare`: one number or two decides.', cpp: '160 and 210. Both can be called `fare`: one number or two decides.' },
            },
            {
              title: 'Seven, and half past seven',
              ask: 'People say “7” or “7 30”. How many minutes after midnight is each?',
              work: ['One number means the hours. Two numbers mean the hours and the minutes.', '“7” is the same as “7 0”.', '7 × 60 = 420, and half an hour more is 450.'],
              answer: '420 and 450. The short version only calls the long one, with 0 minutes.',
            },
            {
              title: 'Two numbers in the call',
              ask: 'The animation gets 3 and 5 instead of 4. What happens now?',
              algo: 'pl-fn-overload',
              input: { args: '3, 5' },
              answer: { any: 'It works, and prints 15: the name leads to the version with two numbers. The version with one can’t be reached any more.', java: 'The version with two whole numbers runs, and prints 15. The number of arguments was enough to decide.', cpp: 'The version with two whole numbers runs, and prints 15. The number of arguments was enough to decide.' },
            },
          ],
        },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'go', 'rust'],
      blocks: [
        {
          t: 'tries',
          items: [
            {
              title: 'A taxi by day and at night',
              ask: 'A taxi costs 20 rupees a kilometre, and at night 50 more. What do 8 km cost by day, and at night?',
              work: ['By day the function is given the kilometres. At night it is given the kilometres and the extra charge.', 'The night fare is the day fare plus the extra. So one function can call the other.', 'By day: 8 × 20 = 160. At night: 160 + 50.'],
              answer: '160 and 210. Two functions, so two names: one for the day and one for the night.',
            },
            {
              title: 'Seven, and half past seven',
              ask: 'People say “7” or “7 30”. How many minutes after midnight is each?',
              work: ['One number means the hours. Two numbers mean the hours and the minutes.', '“7” is the same as “7 0”.', '7 × 60 = 420, and half an hour more is 450.'],
              answer: '420 and 450. The short function only calls the long one, with 0 minutes.',
            },
            {
              title: 'One number for both',
              ask: 'A square needs one number, and so does a circle. You are given 10. How big is the area?',
              work: ['As the side of a square: 10 × 10 = 100.', 'As the radius of a circle: 3.14 × 10 × 10 = 314.', 'The 10 looks the same in both cases.'],
              answer: 'Nobody can say. Here only the name of the function tells which one is meant.',
            },
          ],
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['One question about different things', { any: 'Area of a square, area of a circle: two names that begin alike.', java: 'Area from one side or from two: the reader sees one idea.', cpp: 'Area from one side or from two: the reader sees one idea.' }],
        ['In the library', {
          c: '`abs` is for int, `labs` for long and `fabs` for double.',
          cpp: '`std::abs` takes whole numbers and decimal numbers.',
          java: '`println` takes a number, a text or a true or false.',
          python: '`max` takes a list or several numbers. It is one function that looks at what it got.',
          js: '`Math.max` takes any number of numbers. It is one function, written for that.',
          go: 'The package strconv has `ParseInt`, `ParseFloat` and `ParseBool`.',
          rust: 'A text has `split`, `splitn` and `split_whitespace`.',
        }],
      ],
      avoid: [{ any: 'Don’t build one function that guesses which job is meant. Two names are clearer.', java: 'The versions do different jobs. Then one name misleads, and two names are clearer.', cpp: 'The versions do different jobs. Then one name misleads, and two names are clearer.' }],
    },
    { t: 'breakit', id: 'overloading', title: 'More than one area', say: 'The square has side 4, so the first line should be 16.' },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Using names that don’t say the difference: `area1`, `area2`.', java: 'Writing `area(4)` when you mean the circle.', cpp: 'Writing `area(4)` when you mean the circle.' },
          { any: 'Sooner or later someone calls the wrong one. No error, only a wrong area.', java: 'No error, but 16: that is the square.', cpp: 'No error, but 16: that is the square.' },
          { any: 'Put the shape into the name.', java: 'Write `area(4.0)`. The type of the value decides.', cpp: 'Write `area(4.0)`. The type of the value decides.' },
        ],
        ['Writing the same sum into both versions.', 'You repair one, and the bug lives on in the other.', 'Let one call the other.'],
      ],
      points: [
        { any: 'One name, one function.', java: 'One name, several functions: what you pass decides.', cpp: 'One name, several functions: what you pass decides.' },
        { any: 'A second function needs a second name.', java: 'The type of the result never decides.', cpp: 'The type of the result never decides.' },
        'Versions that belong together share the work.',
      ],
    },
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
    { t: 'check', ids: ['fn-ovl-which', 'fn-ovl-langs', 'fn-ovl-return'] },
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
  ],
}

export const defaultsPage: Page = {
  id: 'defaults',
  title: 'Default arguments',
  summary: 'A value to use when the caller leaves one out.',
  blocks: [
    {
      t: 'start',
      title: 'The usual value',
      scene: 'A shop adds 18 percent tax to nearly everything. Should the cashier have to type 18 for every single thing they sell?',
      before: 'Without a usual value every call says all of it: `total(100, 18)`, `total(250, 18)`, `total(40, 18)`.',
      trouble: 'Everybody has to know the 18 by heart. And among all those 18s, nobody sees the one call that is different.',
      idea: {
        any: 'Write the usual value **once**, in the definition. A caller who leaves it out gets it. A caller who gives another value gets that.',
        c: 'Write a **second, shorter function**. It fills in the usual value and calls the full one.',
        go: 'Write a **second, shorter function**. It fills in the usual value and calls the full one.',
        java: 'Write a **shorter version** with the same name. It fills in the usual value and calls the full one.',
        rust: 'Let the caller say “nothing chosen”: `None`. Then the function takes the usual value.',
      },
      like: [
        ['receipt', 'The price, different every time', 'an argument you must always give'],
        ['repeat', '18 percent, nearly always', 'the **default**'],
        ['pencil', '5 percent, typed in this once', 'an argument that takes its place'],
      ],
      terms: [['Default', 'The value that is used when the caller chooses none.']],
    },
    { t: 'viz', algo: 'pl-fn-story-tax', caption: 'An empty label and a label with 0 are not the same thing.' },
    {
      t: 'reason',
      steps: [
        ['What does the cashier really decide?', 'The price, every time. The percent hardly ever: it is 18, except for a few goods.'],
        ['Who should know the 18, then?', 'The till, not the cashier. It is the same for everyone, so one place is enough.'],
        ['And goods with another percent?', 'The cashier must still be able to say it. What is said counts. The usual value waits behind it.'],
        ['How does the till see that nothing was said?', 'It has to tell “nothing” from “0 percent”. Some goods have no tax, and there the 0 was said on purpose.'],
        ['What is such a value called?', { any: 'The value that steps in when nothing was said is a **default**.', c: 'The value that steps in when nothing was said is a **default**. C has no sign for it, so a second function fills it in.', go: 'The value that steps in when nothing was said is a **default**. Go has no sign for it, so a second function fills it in.', java: 'The value that steps in when nothing was said is a **default**. Java has no sign for it, so a second version fills it in.', rust: 'The value that steps in when nothing was said is a **default**. In Rust, `None` says “nothing”.' }],
      ],
    },
    { t: 'viz', algo: 'pl-fn-default', caption: 'Leave an argument out and a value chosen in advance takes its place.' },
    { t: 'syntax', id: 'defaults', title: 'Where the default is written' },
    {
      t: 'recipe',
      title: 'How to give a usual value, and why',
      steps: [
        ['Ask which value is nearly always the same.', 'Only that one earns a default. A price has no usual value.'],
        [
          { any: 'Put that parameter last.', c: 'Write the full function first, with every parameter.', go: 'Write the full function first, with every parameter.', java: 'Write the full version first, with every parameter.', rust: 'Make that parameter an `Option`.' },
          { any: 'Arguments fill the places from the left, so only the end can stay empty.', c: 'All the real work is there, in one place.', go: 'All the real work is there, in one place.', java: 'All the real work is there, in one place.', rust: 'It holds either `Some` value or `None`.' },
        ],
        [
          { any: 'Write the usual value behind it: `percent = 18`.', python: 'Write the usual value behind it: `percent=18`.', c: 'Write the short function: it passes 18 to the full one.', go: 'Write the short function: it passes 18 to the full one.', java: 'Write the short version: it passes 18 to the full one.', rust: 'In the body, take what came or the usual value: `percent.unwrap_or(18)`.' },
          'When 18 changes, you change it here and nowhere else.',
        ],
        ['Try three calls: without a value, with 5, and with 0.', '0 is a value too, and must not turn into 18.'],
      ],
    },
    {
      t: 'worked',
      title: 'When the percent is 0, step by step',
      goal: 'A price of 200: first with the usual 18 percent, then with 0 percent.',
      algo: 'pl-fn-default',
      input: { a: '200', b: '0' },
    },
    {
      t: 'lab',
      id: 'defaults',
      title: 'Hello by default',
      ask: { q: 'What does the first line print?', options: ['Asha', 'Hello Asha', 'Namaste Asha', 'An error'], answer: 1, miss: ['A greeting is always printed in front of the name.', '', 'That greeting was chosen for the other call.', 'Leaving a value out is allowed here: there is one to fall back on.'], why: 'No greeting was chosen for Asha, so the default, Hello, is used.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Sugar in the tea',
          ask: 'Tea comes with 1 spoon of sugar unless you say something. Three orders: nothing said, “2 spoons”, “no sugar”. How many spoons in all?',
          work: ['Nothing said: the usual 1.', '“2 spoons” was said, so 2.', '“No sugar” was said too: 0, and not the usual 1.'],
          answer: '3 spoons. The third order is the one that goes wrong most often.',
        },
        {
          title: 'Which one deserves a default?',
          ask: 'A train ticket needs a name, a date and a number of seats. Which of the three has a usual value?',
          work: ['The name is different for everyone.', 'The date is different too. A guessed date is a wrong ticket.', 'The seats: most people book one.'],
          answer: 'Only the seats, with 1. For the other two an error is better than a guess.',
        },
        {
          title: 'Saying the usual value',
          ask: 'Something costs 300. In the first call no percent is given, in the second call 18. Do the answers differ?',
          algo: 'pl-fn-default',
          input: { a: '300', b: '18' },
          answer: 'No, both are 354. The second call says what would have happened anyway.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings with a usual choice', 'A printer makes one copy unless you ask for more.'],
        ['In the library', {
          c: '`putchar(c)` is `putc(c, stdout)` with the usual place, the screen, filled in.',
          cpp: '`std::stoi` reads a number in base 10 unless you give another base.',
          java: '`split(",")` is the short version of `split(",", 0)`.',
          python: '`print` ends its line unless you give it another `end`.',
          js: '`n.toString()` writes in base 10, `n.toString(2)` in base 2.',
          go: '`fmt.Println` is `fmt.Fprintln` with the usual place, the screen, filled in.',
          rust: '`args.next().unwrap_or(…)`: take what the user typed, or else the usual value.',
        }],
        ['A new choice in an old function', { any: 'Old calls leave it out and still work.', c: 'Old calls keep using the short function.', go: 'Old calls keep using the short function.', java: 'Old calls keep using the short version.', rust: 'The old function stays, and calls the new one with `None`.' }],
      ],
      avoid: ['There is no usual value. Then make the caller say it. A wrong guess goes unnoticed, an error doesn’t.'],
    },
    { t: 'breakit', id: 'defaults', title: 'Nothing chosen', say: 'Where nothing is chosen, the usual value should step in.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking 0 for “nothing was given”.', 'Goods without tax are charged 18 percent.', 'Ask whether a value came, not whether it is 0.'],
        ['Typing the usual value at every call.', 'The tax rises to 20, and some calls still say 18.', { any: 'Leave it out, and let the function fill it in.', c: 'Call the short function.', go: 'Call the short function.', java: 'Call the short version.', rust: 'Pass `None`.' }],
      ],
      points: [
        'The usual value is written in one place.',
        { any: 'Parameters with a default come last.', c: 'C has no defaults: a shorter function fills the value in.', go: 'Go has no defaults: a shorter function fills the value in.', java: 'Java has no defaults: a shorter version fills the value in.', rust: 'Rust has no defaults: `None` asks for the usual value.' },
        'A value that is given always wins, even 0.',
      ],
    },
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
    { t: 'check', ids: ['fn-dflt-out', 'fn-dflt-zero', 'fn-dflt-order', 'fn-dflt-how'] },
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
  ],
}
