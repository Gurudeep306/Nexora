import type { Page } from '@/learn/types'

/* The preprocessor, headers, linking and make. The C is in in/c.ts. */

const macros: Page = {
  id: 'macros',
  title: 'Before the compiler reads it',
  summary: '#define swaps text for text.',
  blocks: [
    { t: 'viz', algo: 'pl-c-bld-macro' },
    { t: 'syntax', id: 'macros', title: 'Lines that start with #' },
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
    { t: 'breakit', id: 'max', title: 'Room for three', say: 'It should print 3 places.' },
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
    { t: 'viz', algo: 'pl-c-bld-paste' },
    { t: 'syntax', id: 'headers', title: 'A header, line by line' },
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
    { t: 'project', id: 'cup', title: 'Without a guard', say: 'shop.h and main.c both ask for cup.h.' },
    { t: 'breakit', id: 'half', title: 'Half of five', say: 'It should print 2.5.' },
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
      title: 'What belongs into a header',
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
    { t: 'viz', algo: 'pl-c-bld-link', caption: 'Then put int count = 0; into the header.' },
    { t: 'syntax', id: 'linking', title: 'Who may see it?' },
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
    { t: 'project', id: 'two', title: 'Two of them', say: 'The variable itself stands in the header. Read what the linker says.' },
    { t: 'breakit', id: 'count', title: 'Count to three', say: 'It should print 3.' },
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
    { t: 'viz', algo: 'pl-c-bld-make', caption: 'Then change prices.h.' },
    { t: 'syntax', id: 'make', title: 'A Makefile' },
    { t: 'project', id: 'steps', title: 'The three commands by hand', say: 'This is what make types for you.' },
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
    { t: 'breakit', id: 'first', title: 'Up to date, or not?', say: 'The second source is newer than the target. It should say build.' },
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
