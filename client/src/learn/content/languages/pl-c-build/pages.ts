import type { Page } from '@/learn/types'

/* The preprocessor, headers, linking and make. The C is in in/c.ts. */

const macros: Page = {
  id: 'macros',
  title: 'Before the compiler reads it',
  summary: '#define swaps text for text.',
  blocks: [
    {
      t: 'start',
      title: 'Find and replace',
      scene: 'You write an invitation for fifty people, with NAME at the top. Before printing, someone replaces NAME in each letter. They don’t read it. They only swap words.',
      before: 'Without it, the same declarations and numbers stand in every file, written out again.',
      trouble: 'One change means changing all files. C got `#include` and simple `#define` around 1973, after its first years without them.',
      idea: 'Before the compiler reads your file, a first helper goes through it. It **swaps text for text**, and understands nothing.',
      like: [
        ['letters', 'NAME', 'the name after `#define`'],
        ['pencil', 'Asha, Ravi, Meena', 'the text behind it'],
        ['printer', 'Only now is it printed', 'only now the **compiler** reads'],
      ],
      terms: [
        ['Preprocessor', 'The first helper. All its lines begin with `#`.'],
        ['Macro', 'A name that is replaced by a text.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-bld-story-letters', caption: 'The helper swaps words. The reading comes later.' },
    {
      t: 'reason',
      steps: [
        ['What do I want?', 'Something that stands in many places should be written down in one.'],
        ['Who could put it into all the places?', 'Somebody who goes through the text first, before anybody works with it.'],
        ['How much does that helper have to understand?', 'Nothing. It looks for a word, and writes another text there.'],
        ['What is good about that?', 'It works for anything: a number, a type, half a line. No rule of the language stands in the way.'],
        ['And what is dangerous?', 'Just the same. If I put in `a + 1`, it does not become a value first. The text is set in as it is.'],
        ['What are the word and the helper called?', 'The word is a **macro**, made with `#define`. The helper is the **preprocessor**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-bld-macro' },
    { t: 'syntax', id: 'macros', title: 'Lines that start with #' },
    {
      t: 'recipe',
      title: 'How to write a macro, and why',
      steps: [
        ['Ask whether something else does it.', 'An enum for a number, a function for a sum: both are checked by the compiler.'],
        ['Write the name in capitals.', 'The reader sees that this is a swap, not a call.'],
        ['Put brackets round every parameter.', '`a + 1` is handed over as text, and `*` would take only the 1.'],
        ['Put brackets round the whole, and no `;` at the end.', 'It must fit in the middle of a longer sum.'],
      ],
    },
    {
      t: 'lab',
      id: 'twice',
      title: 'Ten times TWICE(3)',
      ask: {
        q: 'TWICE(x) is defined as x + x. What is 10 * TWICE(3)?',
        options: ['33', '60', '36'],
        miss: ['', 'That would need brackets round x + x.', 'Read it as text: 10 * 3 + 3.'],
        answer: 0,
        why: 'The compiler reads 10 * 3 + 3. A macro gives back text, not a value.',
      },
    },
    {
      t: 'worked',
      title: 'Now with brackets',
      goal: 'The same call, but the macro is `((x) * (x))`. What does the compiler get to read?',
      algo: 'pl-c-bld-macro',
      input: { body: '((x) * (x))', a: '3' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Six times two',
          ask: '`#define N 5 + 1` and then `int a[N * 2];`. How many places has a?',
          work: [
            'The text is set in: `5 + 1 * 2`.',
            '`1 * 2` comes first.',
            '5 + 2.',
          ],
          answer: '7, not 12. Write `(5 + 1)`, or better a constant: `enum { N = 6 };`.',
        },
        {
          title: 'Counted twice',
          ask: '`SQ(x)` is `((x) * (x))`. What is wrong with `SQ(i++)`?',
          work: [
            'The text becomes `((i++) * (i++))`.',
            'i goes up two times, in one line, with no order.',
          ],
          answer: 'It is undefined, brackets or not. A function takes its argument once: prefer `static inline int sq(int x)`.',
        },
        {
          title: 'Two instead of three',
          ask: 'How far off is `x * x` without brackets when a is 2?',
          algo: 'pl-c-bld-macro',
          input: { a: '2' },
          answer: 'It says 5, and 9 was meant.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lines for one system only', '`#ifdef _WIN32` keeps lines that only Windows needs.'],
        ['Messages while testing', '`#ifdef DEBUG`, switched on with `gcc -DDEBUG`.'],
        ['`assert`', 'It prints your test, the file and the line. A function can’t do that.'],
      ],
      avoid: [
        'A small function: `static inline` is as fast, and safe.',
        'A constant: an enum or a `const` variable has a type.',
      ],
    },
    { t: 'breakit', id: 'max', title: 'Room for three', say: 'It should print 3 places.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `SQ(i++)`.', 'i goes up twice: the text stands there twice.', 'A function, or change i in a line of its own.'],
        ['Writing `#define MAX = 100`.', 'The compiler complains in a line that looks right.', 'No equals sign. `gcc -E` shows what it reads.'],
      ],
      points: [
        'Text for text, before the compiler.',
        'Brackets round each parameter and the whole.',
        'An argument may be worked out twice.',
        'Macros only for what a function can’t do.',
      ],
    },
    { t: 'arrange', id: 'level', title: 'Loud or quiet', goal: 'Choose the word before the program is compiled. At level 2 it prints loud.' },
    {
      t: 'make',
      id: 'max2',
      title: 'The larger of two',
      task: 'Finish the macro `MAX2(a, b)`: the larger one. main prints 10 * MAX2(a, b + 1).',
      tests: [
        { input: '3 9\n', output: '100\n' },
        { input: '9 3\n', output: '90\n' },
        { input: '4 4\n', output: '50\n' },
      ],
      hints: ['One line is enough: a question with `? :`.', 'Brackets round every a and every b.', 'And one pair round the whole.'],
      slips: [
        { id: 'open', out: ['3\n', '9\n', '4\n'], say: 'The 10 * went into your question, not to its result. What keeps the whole together?' },
        { id: 'smaller', out: ['30\n', '40\n', '40\n'], say: 'That is ten times the smaller one.' },
      ],
    },
    { t: 'check', ids: ['cbu-ma-twice', 'cbu-ma-const', 'cbu-ma-angle'] },
    {
      t: 'deeper',
      title: 'When not to use a macro',
      blocks: [
        {
          t: 'md',
          md: `Nearly always. For a number, write \`enum { MAX = 100 };\` or a const variable. For a small function, write a \`static inline\` function: it is just as fast, checks its types, and works out its argument once. \`SQ(i++)\` would add to i twice.

Macros stay for what only text can do: switching code on and off with \`#ifdef\`, include guards, and \`assert\`, which wants the line number and the words of your test.

\`gcc -E main.c\` shows the program after all the swapping. Try it once, just to see how much stdio.h brings along.

Read more: Kernighan and Ritchie, *The C Programming Language*, 4.11. King, *C Programming: A Modern Approach*, chapter 14. SEI CERT C, [PRE01-C](https://wiki.sei.cmu.edu/confluence/display/c/PRE01-C.+Use+parentheses+within+macros+around+parameter+names). The [GNU preprocessor manual](https://gcc.gnu.org/onlinedocs/cpp/).`,
        },
      ],
    },
  ],
}

const headers: Page = {
  id: 'headers',
  title: 'What #include does',
  summary: 'It pastes a file. A guard keeps it to once.',
  blocks: [
    {
      t: 'start',
      title: 'The menu at the door',
      scene: 'At the door of a restaurant hangs a menu. It says what there is, and what it costs. How it is cooked stands in the kitchen only.',
      before: 'You could write the declaration of `total` at the top of every file that calls it.',
      trouble: 'Then `total` gets a third parameter. One file is forgotten, and calls it the old way.',
      idea: 'A header is the menu: **what exists and how to ask for it**. `#include` copies its text into your file.',
      like: [
        ['list', 'The menu', '`prices.h`, with the declarations'],
        ['food', 'The kitchen', '`prices.c`, with the bodies'],
        ['copy', 'A copy at every table', '`#include "prices.h"`'],
      ],
      terms: [
        ['Declaration', 'It says that something exists, and of which type it is.'],
        ['Definition', 'It makes the thing: a body, or memory.'],
        ['Include guard', 'Three lines that let a header count only once.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['Why can’t main.c simply call a function from prices.c?', 'Each file is compiled alone. While it reads main.c, the compiler has never seen prices.c.'],
        ['What must it know for the call?', 'The name, what goes in, and what comes out. Not how it works.'],
        ['Where do I write that?', 'At the top of main.c. But the next file that calls it needs the same line.'],
        ['What if the function changes one day?', 'Then every one of these lines has to change with it. So there should be only one.'],
        ['How does one line get into many files?', 'It stands in a file of its own, and each `.c` file copies that text in.'],
        ['What are the two called?', 'The file is a **header**, and `#include` does the copying. A guard keeps it from counting twice.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-bld-paste' },
    { t: 'syntax', id: 'headers', title: 'A header, line by line' },
    {
      t: 'recipe',
      title: 'How to write a header, and why',
      steps: [
        ['Begin with `#ifndef PRICES_H` and `#define PRICES_H`.', 'If it is pasted a second time, everything up to `#endif` is skipped.'],
        ['Put in types and declarations of functions.', 'The compiler checks each call against them.'],
        ['Leave out bodies and variables.', 'Each file would make its own, and the linker refuses.'],
        ['Include it in its own `.c` file too.', 'Then the promise is compared with the real function.'],
      ],
    },
    {
      t: 'lab',
      id: 'once',
      title: 'The same lines, twice',
      ask: {
        q: 'These four guarded lines stand in the program twice. How often does it say hello?',
        options: ['0 times', 'once', 'twice'],
        miss: ['The first time, HELLO_H is not defined yet.', '', 'The second time, HELLO_H is defined.'],
        answer: 1,
        why: 'The first copy defines the word, and the second one sees it.',
      },
    },
    {
      t: 'worked',
      title: 'Without the guard',
      goal: 'The same two includes, but cup.h has no guard. What happens to `struct Cup`?',
      algo: 'pl-c-bld-paste',
      input: { guard: 'false' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'In or out?',
          ask: 'What belongs in `prices.h`: `struct Item`, the line `int total(const Item *a, int n);`, the body of total, a helper that only prices.c uses?',
          work: [
            'Others have to know the struct and the line for total.',
            'The body would be made again in every file.',
            'The helper is nobody else’s business.',
          ],
          answer: 'The struct and the declaration. The body and the helper stay in `prices.c`.',
        },
        {
          title: 'A promise that is not kept',
          ask: 'The header says `int total(…)`, and prices.c makes `double total(…)`. When is it noticed?',
          work: [
            'If prices.c includes its own header, the compiler sees both lines.',
            'If not, no single file shows the difference.',
          ],
          answer: 'At once, if prices.c includes prices.h. That is why every `.c` file includes its own header.',
        },
        {
          title: 'A file from the library',
          ask: 'What does `#include <stdio.h>` really bring into a program of five lines?',
          work: [
            'It is only text, like any other header.',
            'It includes more headers itself.',
            '`gcc -E hello.c` shows the result.',
          ],
          answer: 'Hundreds of lines, nearly all declarations. The code of printf is not among them; the linker finds that.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every library', '`stdio.h` is the menu for printf. Its code lies in the library.'],
        ['Your own program', 'As soon as it has a second `.c` file.'],
        ['Work in a team', 'Agree on the header first, then both can begin.'],
      ],
      avoid: [
        'One small file: put the functions above main, and you need no header.',
        'What only one file uses: keep it in that `.c` file.',
      ],
    },
    { t: 'project', id: 'cup', title: 'Without a guard', say: 'shop.h and main.c both ask for cup.h.' },
    { t: 'breakit', id: 'half', title: 'Half of five', say: 'It should print 2.5.' },
    {
      t: 'recap',
      mistakes: [
        ['Including a `.c` file.', 'Everything in it is made twice: “multiple definition”.', 'Include the header, and give both `.c` files to gcc.'],
        ['Two headers with the same guard name.', 'The second one is skipped without a word.', 'Make the name from the name of the file.'],
      ],
      points: [
        'include pastes text, nothing more.',
        'Header: what there is. Source: how it works.',
        '`"…"` for your own headers, `<…>` for those of the system.',
        'A guard in every header.',
      ],
    },
    { t: 'arrange', id: 'guard', title: 'Build the guard', goal: 'The same header follows a second time below. Make sure that it does no harm. It prints 200.' },
    {
      t: 'make',
      id: 'average',
      title: 'Keep the promise',
      task: 'Above main stands the declaration of `average`, as a header would have it. Write the function below main so that it fits.',
      tests: [
        { input: '1 2\n', output: '1.5\n' },
        { input: '4\n', output: '4.0\n' },
        { input: '1 2 6 1\n', output: '2.5\n' },
      ],
      hints: ['The first line is the declaration, with a body in place of the `;`.', 'Add up all n numbers in a double.', 'Then hand back sum / n.'],
      slips: [
        { id: 'whole', out: ['1.0\n', '4.0\n', '2.0\n'], say: 'The part after the point is lost. Of what type is your sum?' },
        { id: 'sum', out: ['3.0\n', '4.0\n', '10.0\n'], say: 'That is the sum of all.' },
      ],
    },
    { t: 'check', ids: ['cbu-he-what', 'cbu-he-guard', 'cbu-he-quotes'] },
    {
      t: 'deeper',
      title: 'What belongs in a header',
      blocks: [
        {
          t: 'md',
          md: `Only what others need: types, declarations of functions, macros. No function bodies and no variables, or each file that includes it gets its own copy, and the linker complains.

Let \`prices.c\` include its own \`prices.h\` first. Then the compiler can compare the promise with the function, and you see at once if the header needs another one.

Many write \`#pragma once\` in place of the guard. It is not in the standard, but every common compiler knows it.

Read more: Kernighan and Ritchie, 4.5 and 4.11.3. King, 15.2. SEI CERT C, [PRE06-C](https://wiki.sei.cmu.edu/confluence/display/c/PRE06-C.+Enclose+header+files+in+an+include+guard). Google's [C++ style guide](https://google.github.io/styleguide/cppguide.html#Header_Files), on headers.`,
        },
      ],
    },
  ],
}

const linking: Page = {
  id: 'linking',
  title: 'One name, many files',
  summary: 'Declared everywhere, made in one place.',
  blocks: [
    {
      t: 'start',
      title: 'One kitchen, many menus',
      scene: 'A dish may stand on the menus of five branches. It is cooked in one kitchen. With no kitchen, nobody gets it. With two, they quarrel.',
      before: 'You could keep the whole program in one file.',
      trouble: 'Every small change compiles everything, two people can’t work on it at once, and all names must differ.',
      idea: 'Each `.c` file is compiled alone. Then the **linker** joins them. For every name it looks for the **one** place that made it.',
      like: [
        ['list', 'It stands on many menus', '`extern int count;`, a declaration'],
        ['food', 'It is cooked in one kitchen', '`int count = 0;`, a definition'],
        ['link', 'Orders find their kitchen', 'the **linker**'],
      ],
      terms: [
        ['Object file', 'What gcc makes of one `.c` file: `main.o`.'],
        ['Linker', 'It joins the object files into one program.'],
        ['`static`', 'In front of a function: only this file may use it.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-bld-story-kitchens', caption: 'Try 0 kitchens, then 2.' },
    {
      t: 'reason',
      steps: [
        ['What does the compiler do with a name it can’t find in this file?', 'If it was declared, it believes me: it exists somewhere. It leaves a gap for the address.'],
        ['Who fills the gaps?', 'Somebody who sees all the files at once, after each has been compiled.'],
        ['What does that one look for?', 'For each name that is used, the place where it was made.'],
        ['What if there is none?', 'Then a gap stays open, and there can be no program.'],
        ['And if there are two?', 'Then nobody can say which one is meant. That is refused as well.'],
        ['Who is it, and what is the rule?', 'The **linker**. The rule: declare as often as you like, **define once**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-bld-link', caption: 'Then put int count = 0; into the header.' },
    { t: 'syntax', id: 'linking', title: 'Who may see it?' },
    {
      t: 'recipe',
      title: 'How to share a name, and why',
      steps: [
        ['Declare it in the header: `extern int count;`.', 'Now every file knows its type, and nobody has made it yet.'],
        ['Define it in one `.c` file: `int count = 0;`.', 'Exactly one place has the memory.'],
        ['Make everything else `static`.', 'Other files can use the same name for something else.'],
        ['Give all `.o` files to gcc.', 'The linker finds only what you hand it.'],
      ],
    },
    {
      t: 'lab',
      id: 'below',
      title: 'Made at the very bottom',
      ask: {
        q: 'count is made in the last line of the file. main says extern int count; and prints it. What comes out?',
        options: ['0', '7', 'an error'],
        miss: ['It gets its 7 before main starts.', '', 'extern has told the compiler that it exists.'],
        answer: 1,
        why: 'extern works for another place in the same file just as well as for another file.',
      },
    },
    {
      t: 'worked',
      title: 'With a definition in the header',
      goal: 'Now count.h says `int count = 0;`. How many kitchens are there?',
      algo: 'pl-c-bld-link',
      input: { line: 'int count = 0;' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'undefined reference',
          ask: '`gcc main.c -o shop` says: undefined reference to `total`. The function is written, in prices.c. What is missing?',
          work: [
            'main.c compiled without a fault, so the header is fine.',
            'The linker saw only main.o.',
            'Nobody told it about prices.c.',
          ],
          answer: 'The file in the command: `gcc main.c prices.c -o shop`.',
        },
        {
          title: 'The same helper twice',
          ask: 'Two files each have a function `check`, for their own use. The linker complains. What helps?',
          work: [
            'Both are visible to all files, so there are two of one name.',
            'Neither is meant for others.',
          ],
          answer: '`static` in front of both. Then each belongs to its own file, and the linker never compares them.',
        },
        {
          title: 'Two mains',
          ask: 'Why does `gcc a.c b.c` fail when each of them is a finished program?',
          work: [
            'Each has a `main`.',
            'Together that makes two of one name.',
          ],
          answer: 'multiple definition of `main`. One program has one main.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Libraries', 'gcc finds the code of `printf` by itself, that of `sqrt` with `-lm`.'],
        ['Quick building', 'Only the changed file is compiled, and then all are joined.'],
        ['Hiding', 'A `static` counter can’t be changed from outside.'],
      ],
      avoid: [
        'A shared variable, only to save a parameter: hand it over instead. Else anybody may change it.',
      ],
    },
    { t: 'project', id: 'two', title: 'Two of them', say: 'The variable itself stands in the header. Read what the linker says.' },
    { t: 'breakit', id: 'count', title: 'Count to three', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Looking for “undefined reference” in the code.', 'Every line is fine, for this comes from the linker.', 'A `.c` file or a library is missing in the command.'],
        ['`static` in a header.', 'Every file gets its own counter, and they don’t agree.', '`extern` in the header, one definition.'],
      ],
      points: [
        'Declared often, defined once.',
        'None: undefined reference. Two: multiple definition.',
        '`static` keeps a name in its file.',
        'Compile each alone, then link.',
      ],
    },
    {
      t: 'make',
      id: 'ticket',
      title: 'Tickets, please',
      task: 'Write `ticket`: 1 at the first call, then 2, then 3. No other file should be able to touch the counter.',
      tests: [
        { input: '3\n', output: '1 2 3\n' },
        { input: '1\n', output: '1\n' },
        { input: '5\n', output: '1 2 3 4 5\n' },
      ],
      hints: ['The counter must live longer than one call.', '`static int last = 0;` outside the function, or inside it.', 'Add one, then hand it back.'],
      slips: [
        { id: 'forgets', out: ['1 1 1\n', '1\n', '1 1 1 1 1\n'], say: 'Everyone gets number 1. Your counter is born anew in each call.' },
        { id: 'zero', out: ['0 1 2\n', '0\n', '0 1 2 3 4\n'], say: 'The first ticket is a 0. Which comes first, adding or handing back?' },
      ],
    },
    { t: 'check', ids: ['cbu-li-undef', 'cbu-li-static', 'cbu-li-where'] },
    {
      t: 'deeper',
      title: 'Two kinds of messages',
      blocks: [
        {
          t: 'md',
          md: `**undefined reference** comes from the linker, not the compiler: every line was fine, but nobody brought the function. You left out a .c file, or a library such as \`-lm\`. **multiple definition**: two files brought it.

Libraries stand last in the command: \`gcc main.c -lm\`. The linker reads from left to right, and takes from a library only what somebody has asked for by then.

A \`static\` function belongs to its file. Make every helper static: it cannot clash with others, and the compiler tells you when nobody uses it.

Read more: Kernighan and Ritchie, 4.3 to 4.6. King, 15.3 and 18.2. Bryant and O'Hallaron, *Computer Systems*, chapter 7. [Storage duration and linkage](https://en.cppreference.com/w/c/language/storage_duration) on cppreference.`,
        },
      ],
    },
  ],
}

const makefile: Page = {
  id: 'make',
  title: 'make: only what has changed',
  summary: 'What is made from what, and how.',
  blocks: [
    {
      t: 'start',
      title: 'Iron only what was washed',
      scene: 'You have twenty shirts in the cupboard, all ironed. One was washed today. You iron that one, not all twenty.',
      before: 'You could type the gcc commands yourself, for the files you changed.',
      trouble: 'One is forgotten, and you look for a fault that you have repaired already.',
      idea: 'Write down **what is made from what**. `make` compares the times of the files, and does again only what is out of date.',
      like: [
        ['clock', 'Washed after it was ironed', 'a source **newer** than its target'],
        ['repeat', 'Iron it again', 'the command of the rule'],
        ['checked', 'The other nineteen stay', '“up to date”'],
      ],
      terms: [
        ['Target', 'The file that a rule makes.'],
        ['Rule', 'A target, what it needs, and the command that makes it.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-bld-story-shirts', caption: 'Try 0, then 4.' },
    {
      t: 'reason',
      steps: [
        ['What do I want after a small change?', 'The new program, and as little waiting as possible.'],
        ['What has to be done again?', 'Only what is made from the file that I changed. All else would come out the same.'],
        ['How does one know what is made from what?', 'It can’t be guessed. Somebody writes it down once: main.o comes from main.c and prices.h.'],
        ['How does one know that a file was changed?', 'By its time. If a source is newer than what was made from it, the result is old.'],
        ['And when main.o is new?', 'Then whatever is made from main.o is old too. So it goes on, up to the program.'],
        ['Who does all this?', '**make**, and the notes are the rules in the **Makefile**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-bld-make', caption: 'Then change prices.h.' },
    { t: 'syntax', id: 'make', title: 'A Makefile' },
    { t: 'project', id: 'steps', title: 'The three commands by hand', say: 'This is what make types for you.' },
    {
      t: 'recipe',
      title: 'How to write a rule, and why',
      steps: [
        ['Write the target, a colon, and all it needs.', 'make compares its time with theirs.'],
        ['Do not forget the headers.', 'A changed header changes every file that includes it.'],
        ['Below it, after a **tab**, the command.', 'Spaces won’t do: “missing separator”.'],
        ['Put the finished program first.', '`make` alone makes the first target.'],
      ],
    },
    {
      t: 'lab',
      id: 'rule',
      title: 'The whole idea in one line',
      ask: {
        q: 'main.o is from 10:00, main.c from 9:00, prices.h from 11:00. What does make say?',
        options: ['main.o is up to date', 'compile main.c'],
        miss: ['One of its two sources is newer.', ''],
        answer: 1,
        why: 'One newer source is enough.',
      },
    },
    {
      t: 'worked',
      title: 'A change in the header',
      goal: 'Now `prices.h` has changed. Which commands run?',
      algo: 'pl-c-bld-make',
      input: { edit: 'prices.h' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A line that is missing',
          ask: 'The rule says `main.o: main.c`, but main.c includes prices.h. You change prices.h and type make. What happens?',
          work: [
            'make knows nothing about prices.h.',
            'main.c is older than main.o.',
            'So main.o is left alone.',
          ],
          answer: 'It keeps the old version, and the program may do strange things. `gcc -MMD` writes these lines for you.',
        },
        {
          title: 'Only the kitchen changed',
          ask: 'How many of the three commands run after a change in prices.c?',
          algo: 'pl-c-bld-make',
          input: { edit: 'prices.c' },
          answer: 'Two: prices.o, and then the program. main.o has nothing to do with it.',
        },
        {
          title: 'Nothing to do',
          ask: 'You type make twice in a row. What does the second one do?',
          algo: 'pl-c-bld-make',
          input: { edit: 'nothing' },
          answer: 'It compares the times, says “up to date”, and runs nothing.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Programs with many files', 'One change: seconds, not minutes.'],
        ['Anything made from something', 'A PDF from a text, a chart from numbers.'],
        ['Short names', '`make test`, `make clean`: nobody has to remember the commands.'],
      ],
      avoid: [
        'One file: `gcc main.c` is enough.',
        'For many systems and compilers: CMake or Meson write the rules for you.',
      ],
    },
    { t: 'breakit', id: 'first', title: 'Up to date, or not?', say: 'The second source is newer than the target. It should say build.' },
    {
      t: 'recap',
      mistakes: [
        ['A header is missing in the rule.', 'make says all is well, and the program behaves strangely.', '`gcc -MMD` writes the lists for you.'],
        ['A file called `clean` in the folder.', '`make clean` does nothing: it is “up to date”.', 'Write `.PHONY: clean`.'],
      ],
      points: [
        'Target: needs, then the command.',
        'Older than one of its needs: make it again.',
        'Changes travel along the arrows.',
        'A tab before each command.',
      ],
    },
    { t: 'arrange', id: 'chain', title: 'In what order?', goal: 'Build what a target needs first, then the target itself. It prints main.o, prices.o, shop.' },
    {
      t: 'make',
      id: 'stale',
      title: 'Must it be built?',
      task: 'Write `stale`: true if at least one source is newer than the target. First comes the time of the target, then those of its sources.',
      tests: [
        { input: '10 5 12\n', output: 'build\n' },
        { input: '10 5 7\n', output: 'up to date\n' },
        { input: '3 8 9\n', output: 'build\n' },
      ],
      hints: ['Look at the sources one by one.', 'Newer means a larger number.', 'One hit is enough: return true at once. After the loop, false.'],
      slips: [
        { id: 'all', out: ['up to date\n', 'up to date\n', 'build\n'], say: 'You build only if all of them are newer. One is enough.' },
        { id: 'older', out: ['build\n', 'build\n', 'up to date\n'], say: 'A source of time 5 is older than a target of time 10. Look at your comparison.' },
      ],
    },
    { t: 'check', ids: ['cbu-mk-tab', 'cbu-mk-header', 'cbu-mk-clean'] },
    {
      t: 'deeper',
      title: 'Let the compiler write the rules',
      blocks: [
        {
          t: 'md',
          md: `Forgetting a header in a rule is the classic mistake: you change it, make says all is well, and the program behaves strangely. \`gcc -MMD -c main.c\` writes the list of headers into \`main.d\`, and the Makefile reads it with \`-include *.d\`.

\`make -j8\` runs eight commands at once. It can, because the arrows say what must wait for what.

Bigger projects let a tool such as CMake or Meson write these files. The idea below stays the same, from 1976: Stuart Feldman wrote make at Bell Labs after a colleague had lost a morning to a file that was never compiled again.

Read more: Kernighan and Pike, *The Unix Programming Environment*, chapter 8. King, 15.4. The [GNU make manual](https://www.gnu.org/software/make/manual/make.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [macros, headers, linking, makefile]
