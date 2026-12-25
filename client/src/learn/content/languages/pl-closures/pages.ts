import type { Page } from '@/learn/types'

/*
 * Functions as values: the words every language shares. The code is in in/<language>.ts.
 */

export const values: Page = {
  id: 'values',
  title: 'A function is a value',
  summary: 'You can hand a function over, just as you hand over a number.',
  blocks: [
    {
      t: 'start',
      title: 'One button for every filter',
      scene: 'A photo app has a button “Apply to all”. Today it should make 300 photos brighter, tomorrow black and white. How many such buttons do you build?',
      before: 'You could write one function for brighter, one for black and white, one for each filter there is.',
      trouble: 'All hold the same loop, and only one line in the middle differs. A mistake in the loop sits in every copy.',
      idea: 'Write the loop once, and let the line in the middle **come in from outside**: as a function, handed over like a number.',
      like: [
        ['switch', 'The button “Apply to all”', 'the function with the loop'],
        ['filter', 'The filter you pick', 'the function you hand over'],
        ['hand', 'Picking it, not using it yet', 'its name **without** brackets'],
        ['repeat', 'The button uses it on each photo', { any: 'the call inside: `f(x)`', java: 'the call inside: `f.applyAsInt(x)`' }],
      ],
      terms: [
        ['Function as a value', 'A function that you store, hand over or put in a list, without calling it.'],
        ['Higher-order function', 'A function that takes a function, or gives one back.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-story-filters', caption: 'Two filters, one button. Look at which part changes and which stays.' },
    {
      t: 'reason',
      steps: [
        ['What do the copies have in common?', 'All of them go from the first photo to the last. That part is always the same.'],
        ['What is different?', 'One line: what happens to a single photo.'],
        ['When a number differs from call to call, what do I do?', 'I make it a parameter. Then the caller decides.'],
        ['Can I do the same with a piece of work?', 'Only if work can be handed over. It can: work with a name is a function.'],
        ['What do I hand over then, and who calls it?', 'The function itself, without brackets. The one who gets it calls it when it is needed. That is a **function as a value**.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-value', caption: 'twice gets a function and a number. It calls the function two times.' },
    { t: 'syntax', id: 'values', title: 'With brackets, and without' },
    {
      t: 'recipe',
      title: 'How to let the caller choose the work',
      steps: [
        ['Write two of the copies side by side.', 'Mark the lines that differ. Those become the function that comes in.'],
        ['Decide what that small function gets and gives back.', { any: 'Here: one number in, one number out.', java: 'Here: one number in, one out. That is an `IntUnaryOperator`.', c: 'Here: an int in, an int out: `int (*f)(int)`.' }],
        ['Add it as a parameter, and call it in the middle.', { any: '`f(x)` works for whatever function has come in.', java: '`f.applyAsInt(x)` works for whatever function has come in.' }],
        [{ any: 'Call the big one with the name of a small one: `twice(add_three, 4)`.', java: 'Call the big one with a small one: `twice(Main::addThree, 4)`.', js: 'Call the big one with the name of a small one: `twice(addThree, 4)`.', go: 'Call the big one with the name of a small one: `twice(addThree, 4)`.' }, 'No brackets behind the small one. You hand over the work, not its result.'],
      ],
    },
    {
      t: 'lab',
      id: 'values',
      title: 'Two functions in a list',
      ask: { q: 'The loop takes each function and calls it with 5. What is printed?', options: ['10, then 10', '25, then 10', '10, then 25', 'the two names'], answer: 2, miss: ['Only the first one doubles. The second squares.', 'The list says doubled first.', '', 'f is called, so you see what it gives back.'], why: 'The first one doubles, the second one squares. They are called in the order of the list.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'A list with two functions in it, and a loop that calls each with 5.',
      lab: 'values',
      rows: [
        { do: 'The list gets two functions: first the one that doubles, then the one that squares. Neither has run yet.' },
        { do: 'Round 1: the loop takes the first function and calls it with 5.', now: { n: '5' } },
        { do: '5 · 2 is 10. Print it.', out: '10' },
        { do: 'Round 2: the same line, but now it holds the second function.', now: { n: '5' } },
        { do: '5 · 5 is 25. Print it.', out: '25' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Ten per cent off, twice',
          ask: 'A function takes 10 % off a price. You give it to `twice`, together with 100. What comes back?',
          work: ['`twice` calls it with 100: 90 comes back.', 'It calls it once more, now with the 90.', '10 % of 90 is only 9.'],
          answer: '81, and not 80. The second discount is taken from the lower price.',
        },
        {
          title: 'The clock and the music',
          ask: 'An alarm app can play music or switch on a lamp at 7. What must the part that watches the time know about lamps?',
          work: ['It knows the time, and it holds one function.', 'At 7 it calls that function.', 'What the function does was decided by whoever set the alarm.'],
          answer: 'Nothing at all. That is why a new kind of alarm needs no change in the clock.',
        },
        {
          title: 'Back to zero',
          ask: 'The animation starts with x = −6, and the function adds 3. What does twice give back?',
          algo: 'pl-fn-value',
          input: { x: '-6', step: '3' },
          answer: '0. −6 becomes −3, and −3 becomes 0.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['“Do this when …”', 'When the button is clicked, when the file has arrived, when it is 7 o’clock: somebody else calls your function at the right moment.'],
        ['In the library', {
          c: '`atexit(f)` takes a function and calls it when the program ends.',
          cpp: '`std::for_each(…, f)` calls f for every item of a range.',
          java: '`new Thread(task)` takes a function and runs it beside the rest once you call `start()`.',
          python: '`threading.Timer(60, f)` calls f one minute after you start it.',
          js: '`setTimeout(f, 1000)` calls f about one second later.',
          go: '`http.HandleFunc("/", f)`: your web server then calls f for each visit.',
          rust: '`thread::spawn(f)` takes a function and runs it beside the rest.',
        }],
      ],
      avoid: ['Only one piece of work is ever done there. Then call that function directly: easier to read and to find.'],
    },
    { t: 'breakit', id: 'values', title: 'Seven and three', say: 'It should print 10.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the brackets where the function **should** run.', {
          c: 'Printing `f` gives some meaningless number, and the compiler warns.',
          cpp: 'Printing `f` gives 1, and the compiler warns.',
          java: 'Printing `f` gives something like `Main$$Lambda…`.',
          python: 'Printing `f` gives something like `<function f at 0x7e…>`.',
          js: 'Printing `f` gives `[Function: f]`.',
          go: 'Printing `f` gives an address like `0x499e40`.',
          rust: 'Printing `f` does not compile: a function can’t be shown as text.',
        }, { any: 'To run it, write brackets and what it needs: `f(5)`.', java: 'To run it, call its method: `f.applyAsInt(5)`.' }],
        ['Handing over a function that takes two numbers where one is expected.', { any: 'The compiler complains that the types don’t match.', c: 'The compiler complains or warns that the types don’t match.', python: 'A `TypeError` inside the big function: an argument is missing.', js: 'No error: the second one is `undefined`, and the sum is `NaN`.' }, 'Look at the call in the middle. What goes in there is what your function must take.'],
      ],
      points: [
        'Without brackets you hold the function. With brackets you hold its result.',
        'The big function decides **when**, the small one decides **what**.',
        'Functions fit in variables, in lists and in parameters.',
      ],
    },
    {
      t: 'make',
      id: 'times',
      title: 'Any number of times',
      task: 'Read n and x. Finish the function that applies `f` to x **n times**, one after the other.',
      tests: [
        { input: '2 4\n', output: '10\n' },
        { input: '0 7\n', output: '7\n' },
        { input: '5 1\n', output: '16\n' },
      ],
      hints: ['What f hands back goes into f again.', 'Which word makes something happen n times instead of once?', 'Turn the if into a loop that runs n times. x = f(x) stays as it is.'],
      slips: [
        { id: 'once', out: ['7\n', '7\n', '4\n'], say: 'f ran one time, whatever n says. What makes a line run again?' },
        { id: 'one-more', out: ['13\n', '10\n', '19\n'], say: 'One call too many, even when n is 0. Look at where your loop ends.' },
        { id: 'lost', out: ['4\n', '7\n', '1\n'], say: 'x comes out as it went in. f hands a new number back each time, and nobody keeps it.' },
      ],
    },
    {
      t: 'bridge',
      id: 'values',
      title: 'Handing one over elsewhere',
      rows: [
        { id: 'type', name: 'Its type' },
        { id: 'hand', name: 'Hand it over' },
        { id: 'run', name: 'Call it inside' },
      ],
    },
    { t: 'check', ids: ['cl-val-out', 'cl-val-brackets', 'cl-val-type', 'cl-val-hof'] },
    {
      t: 'deeper',
      title: 'What is handed over, really?',
      blocks: [
        { t: 'only', langs: ['c', 'cpp', 'go', 'rust'], blocks: [{ t: 'md', md: 'Your code is in memory too. For a plain function, the value is the **address** where its instructions begin. A call through it jumps there.' }] },
        { t: 'only', langs: ['python', 'js'], blocks: [{ t: 'md', md: 'A function is an **object** like any other. You can put it in a list, use it as a key, or ask for its name.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java hands over an **object** with one method. That is why you write `f.applyAsInt(x)` and not `f(x)`. Any interface with one abstract method will do.' }] },
        { t: 'md', md: 'You have met this already: sorting takes a function that says which of two comes first, and a button takes one that says what a click does.' },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, §5.11 "Pointers to Functions"; Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.3; Bloch, *Effective Java*, 3rd ed., items 43 and 44.' },
      ],
    },
  ],
}

export const lambdas: Page = {
  id: 'lambdas',
  title: 'A function without a name',
  summary: 'For a small job, write the function right where it is needed.',
  blocks: [
    {
      t: 'start',
      title: 'Line up by age. No, by height!',
      scene: 'A helper at school can line up any class. You only have to say who comes first: “the younger one”. How much do you want to write down for that?',
      before: 'You could write a named function for it at the top of the file, ten screens away from the one line that uses it.',
      trouble: {
        any: 'Whoever reads the line has to go and look. Soon there are twenty tiny functions, each used once, each with an invented name.',
        c: 'Whoever reads the line has to go and look. In C it can’t be avoided, so the **name** must say it all: `by_length`.',
      },
      idea: {
        any: 'Write the small function **right there**, where it is handed over. It needs no name.',
        c: 'Other languages write it right there, without a name. In C you give it a small, clear name and hand that over.',
      },
      like: [
        ['people', 'The helper who lines people up', 'a big function, like sort'],
        ['message', '“The younger one first”', { any: 'the function without a name', c: 'the small function, `by_age`' }],
        ['question', '“These two: who is first?”', 'one call of your small function'],
      ],
      terms: [
        [{ any: 'Lambda', js: 'Arrow function', go: 'Function literal', rust: 'Closure' }, { any: 'A function written as a value, without a name. Many languages say lambda.', c: 'A function without a name. C has none, but you will meet the word everywhere.', js: 'A function written as a value, with `=>`. Other languages call it a lambda.', go: 'A function written as a value, without a name. Other languages call it a lambda.', rust: 'A function written as a value, with `|…|`. Other languages call it a lambda.' }],
        ['Condition', 'A function that answers only yes or no. Also called a predicate.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-story-line', caption: 'The same helper twice. Only the short sentence in the middle is new.' },
    {
      t: 'reason',
      steps: [
        ['What can the helper do without me?', 'Look at two neighbours, change places, go on to the next. That is the long part.'],
        ['What can the helper not know?', 'What “first” means today: younger, smaller, cheaper, nearer.'],
        ['How often do I need this rule?', 'Once, in this one line.'],
        ['Where would a reader like to find it?', 'In that very line. Then nobody has to look anywhere else.'],
        ['Does it need a name then?', {
          any: 'No. What it gets and what it gives back is enough. A function without a name is a **lambda**.',
          c: 'In C, yes. Elsewhere it could go without: such a function is a **lambda**. A good name does the same service.',
          js: 'No. What it gets and what it gives back is enough: `(x) => …`. That is an **arrow function**.',
          go: 'No. What it gets and what it gives back is enough: `func(x int) int { … }`. That is a **function literal**.',
          rust: 'No. What it gets and what it gives back is enough: `|x| …`. Rust calls it a **closure**.',
        }],
      ],
    },
    { t: 'viz', algo: 'pl-fn-lambda', caption: 'One function walks the list. Another one, much smaller, answers yes or no.' },
    { t: 'syntax', id: 'lambdas', title: 'The smallest function' },
    {
      t: 'recipe',
      title: 'How to write the small function',
      steps: [
        ['Say the rule in one sentence.', '“A number counts if it is odd.” If you need three sentences, write a named function.'],
        ['What does it get?', 'One item for a yes-or-no question. Two items if it has to say who comes first.'],
        ['What does it give back?', 'Yes or no, a number to sort by, or the changed item.'],
        [{ any: 'Write it in the place of the parameter.', c: 'Write it above `main`, and hand over its name.' }, {
          c: '`count_if(xs, n, is_odd)`',
          cpp: '`[](int k) { return k % 2 != 0; }`',
          java: '`k -> k % 2 != 0`',
          python: '`lambda k: k % 2 != 0`',
          js: '`(k) => k % 2 !== 0`',
          go: '`func(k int) bool { return k%2 != 0 }`',
          rust: '`|k| k % 2 != 0`',
        }],
      ],
    },
    {
      t: 'lab',
      id: 'lambdas',
      title: 'Sorted by what?',
      ask: { q: 'The small function gives sort the length of a word. What is printed?', options: ['fig pear banana', 'banana fig pear', 'pear fig banana', 'banana pear fig'], answer: 0, miss: ['', 'The letters are not compared, only the lengths. And short comes first.', 'fig has 3 letters, pear has 4.', 'That would be from long to short.'], why: '3, 4 and 6 letters. sort does the moving; your function says what counts.' },
    },
    {
      t: 'worked',
      title: 'The rule answers three times',
      goal: 'How many of 10, 7 and 4 are odd? One function counts, the other only answers yes or no.',
      algo: 'pl-fn-lambda',
      input: { xs: '10, 7, 4' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Longest word first',
          ask: 'pear, fig and banana stand in a line by length, short ones first. Now you want the longest first. What changes?',
          work: ['Going through the words and moving them: no change.', 'The rule was: the one with **fewer** letters comes first.', 'Turn it round: the one with **more** letters comes first.'],
          answer: 'Only the small function. The line is then banana, pear, fig.',
        },
        {
          title: 'Three hotels',
          ask: 'A costs 90 and is 2 km away. B: 60 and 5 km. C: 75 and 1 km. Who is first by each?',
          work: ['By price: 60, 75, 90. That is B, C, A.', 'By distance: 1, 2, 5. That is C, A, B.'],
          answer: 'B by price, C by distance. A travel site only swaps the small function when you pick another order.',
        },
        {
          title: 'Nobody gets a yes',
          ask: 'The list is 2 and 4, and we count the odd ones. What comes out?',
          algo: 'pl-fn-lambda',
          input: { xs: '2, 4' },
          answer: '0. The small function was asked twice and said no both times. That is a proper answer, not an error.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sort by, search for, count if', 'The library brings the loop. You bring the short rule, in the same line.'],
        ['In the library', {
          c: '`bsearch` finds an item in a sorted array. You give it the function that compares two of them.',
          cpp: '`std::count_if(xs.begin(), xs.end(), [](int x) { return x < 0; })` counts what is below zero.',
          java: '`list.removeIf(x -> x < 0)` throws out everything below zero.',
          python: '`max(words, key=lambda w: w.count("a"))` finds the word with the most a’s.',
          js: '`xs.some((x) => x < 0)` tells you whether anything is below zero.',
          go: '`slices.IndexFunc(xs, func(x int) bool { return x < 0 })` finds where the first one below zero is.',
          rust: '`xs.retain(|x| *x >= 0)` throws out everything below zero.',
        }],
      ],
      avoid: ['The rule needs more than two or three lines, or you need it in a second place. Then it has earned a name.'],
    },
    { t: 'breakit', id: 'lambdas', title: 'Double four', say: 'It should print 8.' },
    {
      t: 'recap',
      mistakes: [
        ['Comparing the wrong way round when sorting.', 'Everything is sorted, but from long to short.', 'Try it with two items. Which one should come first, and what does your rule say?'],
        ['Putting the whole job into the small function, loop and all.', 'It is long, and it is called for each item, so everything happens many times.', 'It should think about **one** item, or one pair. The big function does the walking.'],
      ],
      points: [
        { any: 'A lambda is an ordinary function, only without a name.', c: 'C has no lambdas. A small function with a clear name does the job.', js: 'An arrow function is an ordinary value, only written very short.' },
        'The big function calls it, once for each item or pair.',
        'Short and used once: write it in place. Otherwise give it a name.',
      ],
    },
    {
      t: 'make',
      id: 'big',
      title: 'More than ten',
      task: 'Read some numbers. Print how many are **more than 10**. Only the small function has to change.',
      tests: [
        { input: '4 12 30 7\n', output: '2\n' },
        { input: '10 11\n', output: '1\n' },
        { input: '3\n', output: '0\n' },
      ],
      hints: ['One line decides which numbers count.', 'It gets one number, k, and answers yes or no.', 'Compare k with 10 instead of 0.'],
      slips: [
        { id: 'zero', out: ['4\n', '2\n', '1\n'], say: 'Every number above 0 counts. Which small function decides that?' },
        { id: 'ten-too', out: ['2\n', '2\n', '0\n'], say: 'The second test has a 10 in it. Is 10 more than 10?' },
        { id: 'small', out: ['2\n', '0\n', '1\n'], say: 'You count the small ones. Which way does the sign point?' },
        { id: 'sum', langs: ['c', 'python', 'js', 'go', 'rust'], out: ['42\n', '11\n', '0\n'], say: 'Those numbers are added up. The task asks how many there are.' },
      ],
    },
    {
      t: 'bridge',
      id: 'lambdas',
      title: 'Without a name elsewhere',
      rows: [
        { id: 'short', name: 'One value' },
        { id: 'long', name: 'Several lines' },
      ],
    },
    { t: 'check', ids: ['cl-lam-syntax', 'cl-lam-fill', 'cl-lam-js', 'cl-lam-c'] },
    {
      t: 'deeper',
      title: 'When a name is better',
      blocks: [
        { t: 'md', md: 'A name explains. If the function is longer than a line or two, or needed in two places, give it one.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'PEP 8 says it outright: don\'t write `f = lambda x: 2 * x`. If it gets a name anyway, `def` is the better way, and error messages then show that name. A lambda that only calls another function isn\'t needed either: `key=len` does the same as `key=lambda word: len(word)`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'To hand back an object from an arrow function, wrap it: `(x) => ({ value: x })`. Without the round brackets, the braces are read as a body.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'If a lambda only calls one method, a method reference is often clearer: `String::length` for `s -> s.length()`.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'Behind each lambda the compiler makes a small class of its own, with a call operator. So `auto` is the only way to write its type.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Types are worked out from the first use. After `f(3)` the parameter is a number, and `f("a")` is refused.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'For `qsort` the functions get `const void *`, because C has one `qsort` for every type. You turn it back into the real type inside.' }] },
        { t: 'md', md: 'The word **lambda** comes from Alonzo Church, who in the 1930s wrote functions as λx. x + 1.' },
        { t: 'md', md: '**Sources.** Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.3.2; Bloch, *Effective Java*, 3rd ed., item 42; PEP 8, "Programming Recommendations"; Klabnik & Nichols, *The Rust Programming Language*, ch. 13.1.' },
      ],
    },
  ],
}

export const capture: Page = {
  id: 'capture',
  title: 'A backpack of variables',
  summary: 'A closure is a function and the variables it carries.',
  blocks: [
    {
      t: 'start',
      title: 'Two gates, two counters',
      scene: 'A stadium has two gates. At each one, a guard counts the visitors with a click counter in the hand. Where is the number between two clicks?',
      before: 'A variable inside a function starts anew at each call. So the count would have to live outside, where everybody can reach it.',
      trouble: 'With one shared count, both gates mix. With `count1`, `count2`, `count3` you need a new variable, and a new function, for each new gate.',
      idea: {
        any: 'Let the function **carry its own variable**. Make one for each gate, and each remembers its own number.',
        c: 'Put the count into a **struct**, and hand that struct to the function. One struct for each gate.',
      },
      like: [
        ['gauge', 'The click counter', { any: 'the function that is handed out', c: 'the struct with the count in it' }],
        ['backpack', 'The number inside it', { any: 'the variable it carries: `count`', c: 'the field `count`' }],
        ['people', 'A guard at each gate', { any: '`a` and `b`, made one after the other', c: '`a` and `b`, two structs' }],
        ['house', 'The office that hands them out', { any: '`make_counter`, which ends at once', java: '`makeCounter`, which ends at once', js: '`makeCounter`, which ends at once', go: '`makeCounter`, which ends at once', c: 'the line that sets a struct to 0' }],
      ],
      terms: [
        ['Closure', { any: 'A function together with the variables from outside that it uses.', c: 'A function that carries variables along. C has none: here a struct carries them.' }],
        [{ any: 'Capture', c: 'State' }, { any: 'To take a variable from outside along.', c: 'What is remembered from one call to the next.' }],
      ],
    },
    { t: 'viz', algo: 'pl-fn-story-gates', caption: 'Follow one counter. What happens at the other gate does not reach it.' },
    {
      t: 'reason',
      steps: [
        ['Why not a variable inside the function?', 'It is new at each call. The counter would say 1 for ever.'],
        ['And one variable outside for everybody?', 'It remembers. But both gates click on the same number, and anybody could change it.'],
        ['What do I really want?', 'A number that stays, that belongs to one gate only, and that nobody else can touch.'],
        ['Who could keep such a number?', { any: 'The function that counts. It is the only one that needs it.', c: 'Something that belongs to the gate and goes along to each call.' }],
        ['How does it get one of its own?', {
          any: 'It is born inside another call, next to a fresh variable, and takes that variable along. Function plus variable: a **closure**.',
          c: 'Each gate gets a **struct** with its own count, and each call is told which one. Function plus data: what others call a **closure**.',
        }],
      ],
    },
    { t: 'viz', algo: 'pl-fn-closure', caption: 'A call makes a counter and ends. What becomes of its variable?' },
    { t: 'syntax', id: 'capture', title: 'What it takes along' },
    {
      t: 'recipe',
      title: 'How to make a function remember',
      steps: [
        ['Ask what has to be remembered from call to call.', 'Here: one number, the count.'],
        [{ any: 'Write an outer function, and make the variable in it.', c: 'Put it into a struct.', cpp: 'Write an outer function that gives back a lambda.' }, { any: 'Each call of the outer one makes a new variable. That is where “one for each gate” comes from.', c: 'Each struct you make has its own fields. That is where “one for each gate” comes from.' }],
        [{
          any: 'Inside it, write the function that uses the variable.',
          python: 'Inside it, write the function that uses the variable, with `nonlocal`.',
          cpp: 'Name what it carries: `[count = 0]`, and `mutable`.',
          java: 'Inside it, write the lambda. Keep the count in an array of one.',
          rust: 'Inside it, write the closure with `move`.',
          c: 'Write a function that takes a pointer to the struct.',
        }, {
          any: 'It may read and change the variable, long after the outer call has ended.',
          python: 'Without `nonlocal` you could read count, but not give it a new value.',
          cpp: 'Without `mutable` it could read count, but not change it.',
          java: 'A lambda may not change a number from outside, but it may change what is in an array.',
          rust: '`move` takes count along. Otherwise it would end with the outer call.',
          c: 'The pointer leads to the real struct, not to a copy.',
        }],
        [{ any: 'Give the inner function back, without calling it.', c: 'Hand over the address at each call: `next(&a)`.' }, { any: 'Store it: `a = make_counter()`. From now on `a()` counts.', c: 'So you say each time which counter is meant.', java: 'Store it as `a`. From now on `a.getAsInt()` counts.', js: 'Store it: `a = makeCounter()`. From now on `a()` counts.', go: 'Store it: `a := makeCounter()`. From now on `a()` counts.' }],
      ],
    },
    {
      t: 'lab',
      id: 'capture',
      title: 'Two at once',
      ask: { q: 'a counts twice, then b counts once. What is printed?', options: ['1, 2, 3', '1, 2, 1', '1, 1, 1', '0, 1, 0'], answer: 1, miss: ['b does not go on where a stopped.', '', 'a remembers its count from one call to the next.', 'The count goes up before it is handed back.'], why: 'Each counter carries a count of its own. b knows nothing of a.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Two counters, three clicks.',
      lab: 'capture',
      rows: [
        { do: { any: 'a is made. It carries a count of its own.', c: 'a is made, with a count of its own.' }, now: { count: '0' } },
        { do: 'b is made, with another count.', now: { count: '0' } },
        { do: 'Click on a. Its count goes up, and is printed.', now: { count: '1' }, out: '1' },
        { do: 'Click on a again. It goes on from where it was.', now: { count: '2' }, out: '2' },
        { do: 'Click on b. This is the other count: it was still 0.', now: { count: '1' }, out: '1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three Buy buttons',
          ask: 'A cup, a pen and a bag each have a button “Buy”. You click the second. How does it know what to buy?',
          work: ['When the page was built, three functions were made.', 'Each took its own product along: cup, pen, bag.', 'The click only says: run.'],
          answer: 'The second function carries “pen”. The click itself knows nothing about pens.',
        },
        {
          title: 'Two discounts',
          ask: 'One call makes a function that takes off 10 %, another one for 25 %. What do both say to a price of 200?',
          work: ['The first carries 10: 200 − 20 is 180.', 'The second carries 25: 200 − 50 is 150.', 'Neither changes what it carries, so the answers stay the same next time.'],
          answer: '180 and 150. The same code, written once, with a different number in each backpack.',
        },
        {
          title: 'Not from zero',
          ask: 'In the animation, both counters start at 5. What does b say at its first click, after a has clicked twice?',
          algo: 'pl-fn-closure',
          input: { start: '5' },
          answer: '6. a is at 7 by then, but b has its own 5 to start from.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A rule that needs one more thing', { any: 'Sort shops by the distance from **here**: the sorting rule carries “here” along.', c: 'Whoever takes a function in C often takes a `void *` as well. That is the backpack, handed over separately.' }],
        ['In the library', {
          c: '`pthread_create` starts a function in a new thread, and takes a pointer to the data for it.',
          cpp: '`std::thread([&] { … })` starts a lambda that can use the variables around it.',
          java: '`button.addActionListener(e -> …)`: the lambda may use what stood around it, as long as it never changes.',
          python: '`functools.partial(print, "log:")` gives you a print that carries its first word along.',
          js: 'Each handler you give to `addEventListener` remembers the variables that stood around it.',
          go: 'A handler for a web server often carries the way to the database along.',
          rust: '`thread::spawn(move || …)` starts a closure that takes its variables along.',
        }],
      ],
      avoid: ['You remember many things and do many things with them. Then a type of your own with several functions is clearer.'],
    },
    { t: 'breakit', id: 'capture', title: 'Counting to two', say: 'It should print 1, then 2.' },
    {
      t: 'recap',
      mistakes: [
        [{ any: 'Making the variable in the **inner** function.', c: 'Making the count inside `next`.' }, 'It is new at each call, so every click says 1.', { any: 'Make it one step further out, in the function that hands out the counter.', c: 'It belongs in the struct, which lives longer than the call.' }],
        ['One count at the top of the file for all counters.', 'b goes on where a stopped: 1, 2, 3.', { any: 'Let each call of the outer function make its own.', c: 'Let each struct have its own.' }],
      ],
      points: [
        { any: 'A closure is a function plus the variables it carries.', c: 'A struct plus a function that gets its address does what a closure does.' },
        'Made twice means two separate memories.',
        { any: 'The outer call is over, but what the closure needs lives on.', c: 'You decide where the struct lives, and how long.' },
      ],
    },
    { t: 'arrange', id: 'adder', title: 'Add five', goal: 'Make a function that adds 5, then use it on 10. The program should print 15.' },
    {
      t: 'make',
      id: 'running',
      title: 'A running total',
      task: 'Read some numbers. After each one, print the **total so far**. The total lives with the function, not in the loop.',
      tests: [
        { input: '5 3 2\n', output: '5\n8\n10\n' },
        { input: '7\n', output: '7\n' },
        { input: '1 1 1 1\n', output: '1\n2\n3\n4\n' },
      ],
      hints: ['The variable is there, but nobody ever changes it.', 'First add x to the variable, then hand the variable back.', 'Look at the counter above: how may a function change what it carries?'],
      slips: [
        { id: 'echo', out: ['5\n3\n2\n', '7\n', '1\n1\n1\n1\n'], say: 'You get the same numbers back. The function adds, but it does not remember.' },
        { id: 'behind', out: ['0\n5\n8\n', '0\n', '0\n1\n2\n3\n'], say: 'Every line is one step behind. Which comes first: adding, or handing back?' },
        { id: 'undeclared', langs: ['python'], out: [{ stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }], say: 'Python took total for a name of add itself, and that one has no value yet. Which word says you mean the one around it?' },
      ],
    },
    {
      t: 'bridge',
      id: 'capture',
      title: 'The backpack elsewhere',
      rows: [
        { id: 'carry', name: 'Take a variable along' },
        { id: 'change', name: 'Change it inside' },
      ],
    },
    { t: 'check', ids: ['cl-cap-out', 'cl-cap-each', 'cl-cap-nonlocal', 'cl-cap-java'] },
    {
      t: 'deeper',
      title: 'Where does the variable live?',
      blocks: [
        { t: 'only', langs: ['python', 'js', 'go'], blocks: [{ t: 'md', md: 'The frame of the call is gone. The variable was moved to the heap, and it stays there as long as some function still uses it.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`go build -gcflags=-m` tells you: `moved to heap: count`.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'You can look inside: `a.__closure__[0].cell_contents` is the current count.' }] },
        { t: 'only', langs: ['cpp', 'rust'], blocks: [{ t: 'md', md: 'The variable is part of the function value itself, as a field in a struct. No heap is needed. Copy a C++ counter and you copy its count.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'The lambda object holds a copy of the reference to the array. The array is on the heap and stays while the lambda does.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Libraries in C use the same idea with two parameters: a function pointer and a `void *` with the data it needs. You hand over both.' }] },
        { t: 'md', md: 'A closure is a small object with one method. An object is a set of closures over the same variables. Each can do the work of the other.' },
        { t: 'md', md: '**Sources.** Nystrom, *Crafting Interpreters*, ch. 25 "Closures"; Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §3.1.1; the Go specification, "Function literals"; MDN, "Closures".' },
      ],
    },
  ],
}

export const binding: Page = {
  id: 'binding',
  title: 'The variable, or its value?',
  summary: 'Some languages carry the variable itself, others a copy of what is in it.',
  blocks: [
    {
      t: 'start',
      title: '“See the board” or “Price: 10”?',
      scene: 'Two notes tell you what lunch costs. One says “see the board”, the other says “10”. At noon the board changes to 20. What do you pay?',
      before: 'As long as the board never changes, both notes tell you the same. So nobody notices the difference.',
      trouble: 'A function that carries a variable is such a note too, and variables do change. In a loop, `k` changes at each round.',
      idea: {
        any: 'Know which note you write. Here a function carries **the variable** and looks when **called**. To keep a value, copy it.',
        c: 'Decide it yourself: store the **number** in the struct, or store a **pointer** to the variable.',
        cpp: 'Decide it yourself: `[n]` writes the **value** down now, `[&n]` looks at the **variable** later.',
        java: 'Java always writes the **value** down. That is why it only takes variables that never change.',
        rust: '`move` writes the **value** down now. Without it the closure looks at the **variable**, and the compiler watches over it.',
      },
      like: [
        ['clipboard', 'The board in the canteen', 'the variable `n`'],
        ['eye', '“See the board”', { any: 'a function that looks up `n` when called', c: 'a pointer: `&n`', cpp: '`[&n]`: looks at n when called', java: 'not possible with a plain number', rust: 'without `move`: borrows `n`' }],
        ['pencil', '“Price: 10”', { any: 'a copy, made right now', c: 'the number itself, in the struct', cpp: '`[n]`: a copy, made right now', java: 'what each lambda does: a copy', rust: 'with `move`: a copy, made right now' }],
      ],
      terms: [
        [{ any: 'By reference' }, 'The function has the way to the variable, and sees every change.'],
        ['By value', 'The function has a copy from the moment it was made.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-story-board', caption: 'Before noon you can’t tell the two notes apart. After noon you can.' },
    {
      t: 'reason',
      steps: [
        ['A function uses n. When does it need the value?', 'When it is called. That can be much later than when it was written.'],
        ['What could happen in between?', 'Somebody gives n a new value. A loop does that at each round.'],
        ['Which value do I want then, the old one or the new one?', 'It depends. The volume of a sound: the new one. The product of a button: the one from back then.'],
        ['What does my language do if I say nothing?', {
          python: 'Python keeps the variable. The function looks it up when it is called.',
          js: 'JavaScript keeps the variable. The function looks it up when it is called.',
          go: 'Go keeps the variable. The function looks it up when it is called.',
          cpp: 'C++ makes you say it, in the brackets `[…]`.',
          java: 'Java copies the value, and refuses variables that change. So there is never any doubt.',
          rust: 'Rust borrows the variable, and doesn’t let anybody change it in the meantime.',
          c: 'C does nothing by itself. What I store in the struct is what I get.',
        }],
        ['And if I want the other one?', {
          python: 'I write the value down on the spot: `lambda k=k: k`. That is a copy, carried **by value**.',
          js: 'I make a new variable for each round, with `let` or `const`. Then each function has its own.',
          go: 'I make a new variable for each round. Since Go 1.22, a `for` loop does that by itself.',
          cpp: '`[k]` carries the copy, **by value**. `[&k]` carries the way to the variable, **by reference**.',
          java: 'I put it into an object or an array. Then the way to it is copied, and what is inside may change.',
          rust: '`move` takes the value along, **by value**. Without it, the closure works **by reference**.',
          c: 'The number itself is carried **by value**. Its address would be carried **by reference**.',
        }],
      ],
    },
    { t: 'viz', algo: 'pl-fn-binding', caption: 'A function uses n. Then n changes. Which n does the function see?' },
    { t: 'syntax', id: 'binding', title: 'Both ways' },
    {
      t: 'recipe',
      title: 'How to know what a function will see',
      steps: [
        ['Find the variables that come from outside.', 'They are used in the small function, but made neither in it nor as its parameters.'],
        ['Ask for each: does it change after the function is made?', 'If not, there is nothing to worry about. The counter of a loop always does.'],
        ['Decide: the value from back then, or the one from now?', 'One for each round means back then. A setting that the user may change means now.'],
        ['Write it the way your language wants it.', {
          python: 'Back then: `lambda k=k: …`. Now: just use the name.',
          js: 'Back then: `let` in the loop. Now: a variable outside the loop.',
          go: 'Back then: a variable made in the loop. Now: one made outside it.',
          cpp: 'Back then: `[k]`. Now: `[&k]`, as long as k is still alive.',
          java: 'Back then: `int mine = k;` and use `mine`. Now: an array of one, or an object.',
          rust: 'Back then: `move`. Now: a borrow, or `Cell` if it has to change.',
          c: 'Back then: store the number. Now: store the address, as long as the variable is still alive.',
        }],
      ],
    },
    {
      t: 'lab',
      id: 'binding',
      title: 'Made in a loop',
      ask: { q: 'Each round makes something that remembers k. They are used after the loop. What is printed?', options: ['2, 2, 2', '3, 3, 3', '0, 0, 0', '0, 1, 2'], answer: 3, miss: ['That happens when all share one k. Here each has its own.', 'That happens when all share one k and look after the loop.', 'k moves on in every round.', ''], why: 'Each one keeps the k of its own round. The next program shows how easily that goes wrong.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Three things are made in a loop, and used only after it.',
      lab: 'binding',
      rows: [
        { do: 'Round 1: the first one is made, and keeps 0.', now: { k: '0' } },
        { do: 'Round 2: the second one keeps 1. The first still has its 0.', now: { k: '1' } },
        { do: 'Round 3: the third one keeps 2. The loop is over.', now: { k: '2' } },
        { do: 'Now the first one is used. It has its own 0.', out: '0' },
        { do: 'The second one has its 1.', out: '1' },
        { do: 'And the third one its 2.', out: '2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The sound of a message',
          ask: 'In the morning an app makes a function that plays a sound. Later you turn the volume down. Which volume should it use?',
          work: ['If it wrote down the volume at the start, it stays loud all night.', 'If it looks each time, it finds the new one.'],
          answer: 'The one from now. Here you want the variable, not a copy of its value.',
        },
        {
          title: 'A receipt from March',
          ask: 'In March you bought shoes for 80. In April they cost 90. What should your receipt say when you open it in May?',
          work: ['A receipt that looks up today’s price would say 90.', 'But you paid 80.'],
          answer: '80. Here you want the value from back then, so it has to be copied.',
        },
        {
          title: 'No change at all',
          ask: 'In the animation n is 7 first and 7 later. Can you tell from the result what show carries?',
          algo: 'pl-fn-binding',
          input: { n: '7', m: '7' },
          answer: 'No. 7 comes out either way. A test in which nothing changes can’t find this mistake.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The value from now', 'Settings, the text in a search field, the player’s position: a function that runs later should see the newest.'],
        ['The value from back then', 'Buttons, timers and jobs made in a loop: each one belongs to its own round.'],
      ],
      avoid: ['Before you rely on a shared variable, ask whether a parameter would do. What is handed in at the call needs no guessing.'],
    },
    { t: 'breakit', id: 'binding', title: 'Three that remember', say: 'It should print 0, 1 and 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Trying the functions out **inside** the loop.', { any: 'There k still has the right value, so all looks well. After the loop it goes wrong.', java: 'All looks well there, in any language. After the loop some go wrong. Java stops you before that.', rust: 'All looks well there, in any language. After the loop some go wrong. Rust stops you before that.' }, 'Test them where the program uses them: after the loop.'],
        [{ any: 'Using one variable again for something else later on.', cpp: 'Changing n and expecting a `[n]` lambda to notice.', c: 'Changing n and expecting the struct to notice.', java: 'Changing the variable after a lambda has used it.', rust: 'Changing n and expecting a `move` closure to notice.' }, { any: 'A function made long before suddenly gives another result.', cpp: 'It still gives the old number.', c: 'It still holds the old number.', java: 'The compiler complains, and points at the lambda.', rust: 'It still gives the old number.' }, { any: 'One variable, one job. Make a new one for the new job.', cpp: 'Take `[&n]`, if n lives long enough.', c: 'Store the address `&n`, if n lives long enough.', java: 'Make a second variable for the new value.', rust: 'Hand the new value in as a parameter.' }],
      ],
      points: [
        'The variable, or a copy of its value: they differ as soon as something changes.',
        'Made in a loop, called after it: that is where it shows.',
        { python: 'Python looks up when called. `k=k` keeps the value.', js: '`let` gives each round its own variable, `var` does not.', go: 'Since Go 1.22, each round of a `for` has its own variable.', cpp: '`[n]` is a copy, `[&n]` is n itself.', java: 'Java copies, and so allows only what never changes.', rust: '`move` takes along, without it the closure borrows.', c: 'A number in the struct is a copy, an address is the variable.' },
      ],
    },
    {
      t: 'make',
      id: 'table',
      title: 'Once, twice, three times',
      task: 'Read x. The loop should make three functions: times 1, times 2, times 3. Print what each makes of x.',
      tests: [
        { input: '5\n', output: '5\n10\n15\n' },
        { input: '1\n', output: '1\n2\n3\n' },
        { input: '12\n', output: '12\n24\n36\n' },
      ],
      hints: ['All three lines are the same. So all three use the same variable.', 'Each round needs a k of its own, or a copy of its value.', 'Look at the program you just repaired. The same change works here.'],
      slips: [
        { id: 'after', langs: ['c', 'cpp', 'js', 'go'], out: ['20\n20\n20\n', '4\n4\n4\n', '48\n48\n48\n'], say: 'All three multiply by 4, the k that ended the loop. They share one variable.' },
        { id: 'last', langs: ['java', 'python', 'rust'], out: ['15\n15\n15\n', '3\n3\n3\n', '36\n36\n36\n'], say: 'All three multiply by 3, the last round\'s number. They share one variable.' },
        { id: 'from-zero', out: ['0\n5\n10\n', '0\n1\n2\n', '0\n12\n24\n'], say: 'Each has its own number now. But which number does the first one have?' },
        { id: 'two-only', out: ['5\n10\n', '1\n2\n', '12\n24\n'], say: 'There are two functions, and the task wants three. Which number does your loop leave out?' },
        { id: 'plus', out: ['6\n7\n8\n', '2\n3\n4\n', '13\n14\n15\n'], say: '5 became 6, 7 and 8: k was added. What does three times mean?' },
      ],
    },
    {
      t: 'bridge',
      id: 'binding',
      title: 'Variable or value elsewhere',
      rows: [
        { id: 'what', name: 'It uses n' },
        { id: 'other', name: 'The other way' },
      ],
    },
    { t: 'check', ids: ['cl-bind-py', 'cl-bind-js', 'cl-bind-cpp', 'cl-bind-fix'] },
    {
      t: 'deeper',
      title: 'A trap that changed two languages',
      blocks: [
        { t: 'md', md: 'So many programs fell into the loop trap that languages were changed for it. JavaScript added `let` in 2015: every round of a `for` gets its own variable. Go did the same for its loops in version 1.22, in 2024.' },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Your `go.mod` decides: with `go 1.21` or older in it, the loop still shares one variable. That is why older code has the line `k := k`.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'Be careful with `[&]` when the lambda outlives the block. The variable is gone, and using it is undefined behaviour.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'A pointer to a local variable is only good while that variable lives. If the struct is used later, store the value.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'The compiler checks how long everything lives. The shared, changing variable of other languages must be asked for, with `Cell` or `RefCell`.' }] },
        { t: 'only', langs: ['python', 'js'], blocks: [{ t: 'md', md: 'It is not only loops. A click handler that uses a variable sees its value at the click, not from when the handler was made.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'A for-each loop has a new variable every round: `for (int k : ks) shows.add(() -> k);` is fine.' }] },
        { t: 'md', md: '**Sources.** The Go blog, "Fixing For Loops in Go 1.22"; the Python FAQ, "Why do lambdas defined in a loop with different values all return the same result?"; Meyers, *Effective Modern C++*, item 31; the Java Language Specification, §15.27.2; Nystrom, *Crafting Interpreters*, ch. 25.' },
      ],
    },
  ],
}

export const higher: Page = {
  id: 'higher',
  title: 'Filter, map, reduce',
  summary: 'Three patterns that most loops over a list are made of.',
  blocks: [
    {
      t: 'start',
      title: 'What did the bus cost?',
      scene: 'You come home from a trip with 40 receipts in a bag: bus, tea, hotel. You want one number: how much went on the bus?',
      before: 'You take one receipt after the other and do it all at once: bus or not? which price? how much so far?',
      trouble: 'Three jobs in one head get mixed up. And for “how much went on tea?” you start again from the beginning.',
      idea: {
        any: 'Three small steps, one after the other: **keep** some, **change** each, **bring together**. Each step takes a small function.',
        c: 'See the three jobs in your loop: **keep** some, **change** each, **bring together**. Each has its own place in it.',
        go: 'See the three jobs in your loop: **keep** some, **change** each, **bring together**. Each has its own place in it.',
      },
      like: [
        ['filter', 'Pick the bus receipts', '**filter**: keep some'],
        ['pencil', 'Write down only the price', '**map**: turn each into something else'],
        ['plus', 'Add up the prices', '**reduce**: many become one'],
      ],
      terms: [
        ['Filter', 'Keeps the items that get a yes. The items themselves stay as they are.'],
        ['Map', 'Turns each item into a new one. As many come out as went in.'],
        ['Reduce', 'Makes one value of many, starting from a first value. Also called fold.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-story-tickets', caption: 'Each helper has one short instruction. Which one would you change for tea?' },
    {
      t: 'reason',
      steps: [
        ['What do I look for on a receipt first?', 'Whether it matters at all. Bus stays, all others go.'],
        ['What do I need of those that stay?', 'Not the whole receipt, only the price. So each one becomes a number.'],
        ['And what do I want in the end?', 'Not a list, but one number: the sum.'],
        ['What if the question changes from bus to tea?', 'Only the first step changes. The other two don’t even notice.'],
        ['Do other questions look like this?', 'Very many do: keep some, change each, bring together. So these steps have names: **filter, map and reduce**.'],
      ],
    },
    { t: 'viz', algo: 'pl-fn-pipeline', caption: 'Keep some, change each, bring them together.' },
    { t: 'syntax', id: 'higher', title: 'Read it from top to bottom' },
    {
      t: 'recipe',
      title: 'How to take a question apart',
      steps: [
        ['Say the question in one sentence.', '“The **sum** of the **squares** of the **even** numbers.” Then read it from the back.'],
        ['Which items count? That is the filter.', { any: 'A small function that answers yes or no.', python: 'The `if` at the end of the brackets.', c: 'The `if` in the loop.', go: 'The `if` in the loop.' }],
        ['What do you need of each? That is the map.', { any: 'A small function: one item in, one value out.', python: 'What stands in front of the `for`.', c: 'What you work out from the item.', go: 'What you work out from the item.' }],
        ['What becomes of all of them? That is the reduce.', 'A sum, a count, the largest, one long text. Or leave it out if you want a list.'],
      ],
    },
    {
      t: 'lab',
      id: 'higher',
      title: 'In one go',
      ask: { q: 'The list is 1, 2, 3, 4. Even ones, squared, added up: what is printed?', options: ['6', '20', '30', '36'], answer: 1, miss: ['2 + 4 is 6, but they are squared first.', '', 'That is the sum of all four squares.', 'That is the sum squared. Here each number is squared first.'], why: '2 and 4 are kept. 4 + 16 = 20.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'The sum of the squares of the even numbers in 1, 2, 3, 4.',
      lab: 'higher',
      rows: [
        { do: '1 is odd. It is not kept.' },
        { do: '2 is even. It becomes 4, and the total goes from 0 to 4.' },
        { do: '3 is odd. It is not kept.' },
        { do: '4 is even. It becomes 16, and the total goes from 4 to 20.' },
        { do: 'Nothing is left. Print the total.', out: '20' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Letters in long words',
          ask: 'tea, coffee, juice: how many letters do the words with more than three letters have together?',
          work: ['Filter: tea has only three, so coffee and juice stay.', 'Map: each word becomes its length, 6 and 5.', 'Reduce: 6 + 5.'],
          answer: '11.',
        },
        {
          title: 'The best of those who passed',
          ask: 'The marks are 35, 80 and 62; you pass with 40. What is the best mark that passed? Which step is missing?',
          work: ['Filter: 80 and 62 stay.', 'Map: the marks are needed just as they are, so there is nothing to do.', 'Reduce: this time not the sum, but the larger one of two, again and again.'],
          answer: '80, without a map. You take only the steps you need.',
        },
        {
          title: 'Nothing gets through',
          ask: 'The list is 1, 3, 9. What is the sum of the squares of its even numbers?',
          algo: 'pl-fn-pipeline',
          input: { xs: '1, 3, 9' },
          answer: '0, the value the sum starts with. That is why reduce needs a start value.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Outside of programs too', 'In a spreadsheet, `=SUMIF(A2:A41,"bus",B2:B41)` keeps, picks the price and adds up, all in one cell.'],
        ['In the library', {
          c: 'There is nothing ready for lists. In a Linux terminal, `grep bus trip.txt | wc -l` keeps some lines and counts them.',
          go: 'Go people write the loop. In a Linux terminal, `grep bus trip.txt | wc -l` keeps some lines and counts them.',
          cpp: '`std::views::filter`, `std::views::transform` and, for the sum, `std::accumulate`.',
          java: '`filter`, `map` and `sum` of a stream. For your own way of bringing together there is `reduce`.',
          python: '`sum`, `max`, `any` and `" ".join(…)` all take the list in brackets and make one value of it.',
          js: 'Arrays have `filter`, `map` and `reduce`. For one text of many there is `join`.',
          rust: '`filter`, `map`, `sum`, `max` and `collect` on any iterator.',
        }],
      ],
      avoid: ['You stop early, or do several things with each item. Then a plain loop is easier to read.'],
    },
    { t: 'breakit', id: 'higher', title: 'Down to one number', say: 'It should print 4.' },
    {
      t: 'recap',
      mistakes: [
        ['Changing the items first and choosing afterwards.', 'You want the even ones doubled. But once doubled, **all** are even, and all are kept.', 'Choose first, as long as the question is about the original.'],
        [{ any: 'Leaving out the last step.', c: 'Setting `total = 0` inside the loop.', go: 'Setting `total = 0` inside the loop.' }, {
          c: 'Only the last item that was kept is in it.',
          go: 'Only the last item that was kept is in it.',
          cpp: 'You have a view of numbers, and nothing has been worked out yet.',
          java: 'You print something like `ReferencePipeline$3@18ce…`, and nothing has been worked out.',
          python: 'You print `<generator object …>`, and nothing has been worked out.',
          js: 'You have an array where you wanted one number.',
          rust: 'The compiler warns: `unused Map that must be used`. Nothing has been worked out.',
        }, { any: 'Say what should become of them: a sum, a count, a list.', c: 'Set it once, before the loop. That is the start value.', go: 'Set it once, before the loop. That is the start value.' }],
      ],
      points: [
        'Filter: fewer items, unchanged. Map: as many items, changed.',
        'Reduce: one value, and it needs something to start from.',
        'Another question often changes only one of the three.',
      ],
    },
    { t: 'arrange', id: 'pipe', title: 'Odd ones, times ten', goal: 'From 1, 2, 3, 4, keep the odd numbers and print each times ten: 10, then 30.' },
    {
      t: 'make',
      id: 'evens',
      title: 'Only the even ones',
      task: 'Read some numbers. Square the **even** ones and print their sum. One step is not there yet.',
      tests: [
        { input: '1 2 3 4\n', output: '20\n' },
        { input: '5 7\n', output: '0\n' },
        { input: '-4 3\n', output: '16\n' },
      ],
      hints: ['Squaring and adding are done. What about keeping only some?', 'A number is even when dividing by 2 leaves nothing.', 'Put the test x % 2 == 0 before the squaring.'],
      slips: [
        { id: 'all', out: ['30\n', '74\n', '25\n'], say: 'The odd numbers are in the sum too. Which step should have kept them out?' },
        { id: 'plain', out: ['6\n', '0\n', '-4\n'], say: 'The right numbers got through, but nobody squared them.' },
        { id: 'odd', out: ['10\n', '74\n', '9\n'], say: 'Those are the odd ones, squared and added. Turn the test round.' },
        { id: 'how-many', out: ['2\n', '0\n', '1\n'], say: 'That is how many even numbers there are. Their squares should be added up.' },
      ],
    },
    {
      t: 'bridge',
      id: 'higher',
      title: 'The three patterns elsewhere',
      rows: [
        { id: 'keep', name: 'Keep some' },
        { id: 'turn', name: 'Change each' },
        { id: 'fold', name: 'Bring together' },
      ],
    },
    { t: 'check', ids: ['cl-hof-out', 'cl-hof-order', 'cl-hof-lazy', 'cl-hof-reduce'] },
    {
      t: 'deeper',
      title: 'A chain or a loop?',
      blocks: [
        { t: 'md', md: 'A chain says **what** you want, step by step. A loop says **how**. Take the loop when you must stop early, or when one pass changes several things.' },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Each step here builds a whole new array. For a few thousand items nobody notices.' }] },
        { t: 'only', langs: ['java', 'rust', 'python', 'cpp'], blocks: [{ t: 'md', md: 'The steps can be **lazy**: each item goes through all of them before the next one starts, and no list is built in between. In Python that is `(…)` instead of `[…]`.' }] },
        { t: 'only', langs: ['go', 'c'], blocks: [{ t: 'md', md: 'Your language has no such chain in its library for lists, and its programmers don\'t miss it. The names still help: "a filter, then a sum" tells a colleague everything.' }] },
        { t: 'md', md: 'At Google the same two words, map and reduce, once named a way to spread work over thousands of computers. It only works because each item can be handled on its own.' },
        { t: 'md', md: '**Sources.** Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §2.2.3 "Sequences as Conventional Interfaces"; Bloch, *Effective Java*, 3rd ed., item 45; the Python "Functional Programming HOWTO"; Dean & Ghemawat, "MapReduce", OSDI 2004.' },
      ],
    },
  ],
}
