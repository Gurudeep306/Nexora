import type { Page } from '@/learn/types'

/* Classes and objects: the shared words. The C++ is in in/cpp.ts. */

const object: Page = {
  id: 'object',
  title: 'Data and its functions together',
  summary: 'A class is a plan. Objects are the things made from it.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-cla-this', caption: '`this` is the hidden extra argument of every member function.' },
    { t: 'syntax', id: 'class', title: 'The plan, and a thing made from it' },
    {
      t: 'lab',
      id: 'clicks',
      title: 'Two counters',
      ask: {
        q: 'a is clicked twice and b once. What is printed?',
        options: ['3 3', '2 1', '3 0'],
        miss: ['That needs one n shared by both. Each object has its own.', '', 'b was clicked once as well.'],
        answer: 1,
        why: 'Each object has its own n. A click changes only the object before the dot.',
      },
    },
    { t: 'breakit', id: 'semicolon', title: 'A point on the map', say: 'It should print 3.' },
    {
      t: 'make',
      id: 'robot',
      title: 'Drive the robot',
      task: 'A robot starts at 0 0. Read a text of steps: `U` adds 1 to y, `D` takes 1 away, `R` adds 1 to x, `L` takes 1 away. Write `step` as a member of `Robot`, and print x and y.',
      tests: [
        { input: 'UURD\n', output: '1 1\n' },
        { input: 'LLL\n', output: '-3 0\n' },
        { input: 'UDLR\n', output: '0 0\n' },
        { input: 'DDR\n', output: '1 -2\n' },
      ],
      hints: ['The robot remembers where it is: two members, `x` and `y`, both starting at 0.', '`void step(char c)` changes x or y.', 'Make **one** robot before the loop, and call `r.step(c)` for each letter.'],
      slips: [
        { id: 'new-robot', out: ['0 -1\n', '-1 0\n', '1 0\n', '1 0\n'], say: 'Only the last step counts. Each letter seems to get a fresh robot at 0 0.' },
        { id: 'upside-down', out: ['1 -1\n', '-3 0\n', '0 0\n', '1 2\n'], say: 'Up and down are swapped: here, U makes y larger.' },
      ],
    },
    { t: 'check', ids: ['cla-ob-this', 'cla-ob-struct', 'cla-ob-size'] },
    {
      t: 'deeper',
      title: 'class or struct?',
      blocks: [
        {
          t: 'md',
          md: `The only difference: in a \`struct\` everything is public until you say otherwise, in a \`class\` everything is private. By custom, a struct is a plain bundle of values, and a class has a rule to protect.

The functions take no room in the object. Two ints make 8 bytes, with or without member functions.

Read more: C++ Core Guidelines [C.2](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-struct): use class if the class has an invariant. Stroustrup, *A Tour of C++*, chapter 5. [eel.is/c++draft/class](https://eel.is/c++draft/class).`,
        },
      ],
    },
  ],
}

const build: Page = {
  id: 'build',
  title: 'Constructors',
  summary: 'The function that runs when an object is made.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-cla-build', caption: 'After the constructor, every member has a sensible value. That is its whole job.' },
    { t: 'syntax', id: 'ctor', title: 'The name of the class, and a colon' },
    {
      t: 'lab',
      id: 'defaults',
      title: 'Values set in the class',
      ask: {
        q: 'What is printed for the box made with one number?',
        options: ['5 x 0', '5 x 1', '5 x 5'],
        miss: ['The int is never left at 0: a value is written beside it.', '', 'The one number fills only the first member.'],
        answer: 1,
        why: 'The list fills width. height is not in it, so the value written beside the member is used.',
      },
    },
    { t: 'breakit', id: 'no-default', title: 'Three timers', say: 'It should print 0.' },
    { t: 'arrange', id: 'box', title: 'A whole class', goal: 'Write Box, so that main can make a box of 3 by 4 and print its area, 12.' },
    {
      t: 'make',
      id: 'clock',
      title: 'Time of day',
      task: 'Read minutes since midnight. Give `Clock` a constructor that turns them into hours and minutes, and start again after 24 hours. Print it as `h:mm`.',
      tests: [
        { input: '75\n', output: '1:15\n' },
        { input: '5\n', output: '0:05\n' },
        { input: '1500\n', output: '1:00\n' },
        { input: '1439\n', output: '23:59\n' },
      ],
      hints: ['`total / 60` are the hours, `total % 60` the minutes.', 'The hours start again: `total / 60 % 24`.', 'Print a `0` before minutes that are less than 10.'],
      slips: [
        { id: 'no-zero', out: ['1:15\n', '0:5\n', '1:0\n', '23:59\n'], say: 'Five past midnight is 0:05. Minutes below 10 need a zero in front.' },
        { id: 'no-wrap', out: ['1:15\n', '0:05\n', '25:00\n', '23:59\n'], say: 'A clock never shows 25 hours. After 23 it starts again at 0.' },
      ],
    },
    { t: 'check', ids: ['cla-bu-order', 'cla-bu-explicit', 'cla-bu-const'] },
    {
      t: 'deeper',
      title: 'Why the list, and not the body',
      blocks: [
        {
          t: 'md',
          md: `Before the body starts, every member has been made already. \`name = n;\` in the body therefore makes an empty string first and then overwrites it. A const member or a reference cannot be overwritten at all, so it has to be in the list.

The members are filled in the order **of the class**, whatever order the list has. Write both the same way.

\`explicit\` in front of a constructor with one argument stops \`Timer t = 5;\` and other silent conversions.

Read more: Meyers, *Effective C++*, Item 4. C++ Core Guidelines [C.47](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-order), [C.49](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-initialize) and [C.46](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-explicit).`,
        },
      ],
    },
  ],
}

const guard: Page = {
  id: 'private',
  title: 'private: a rule that always holds',
  summary: 'Hide the data, and offer functions that keep it right.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-cla-guard', caption: 'Make one amount larger than all there is.' },
    { t: 'syntax', id: 'access', title: 'What others may touch' },
    {
      t: 'lab',
      id: 'wallet',
      title: 'Two tries',
      ask: {
        q: 'The wallet holds 50. What is printed?',
        options: ['1 1 -10', '1 0 20', '1 0 50'],
        miss: ['A balance below zero is what the check prevents.', '', 'The first 30 really were taken.'],
        answer: 1,
        why: 'The first 30 are taken. 20 is left, so the second 30 are refused.',
      },
    },
    { t: 'breakit', id: 'reach-in', title: 'Put 10 more in', say: 'It should print 60.' },
    { t: 'arrange', id: 'take', title: 'Write the guard', goal: 'take refuses when there is too little. It prints 1 20, then 0 20.' },
    {
      t: 'make',
      id: 'battery',
      title: 'Between 0 and 100',
      task: 'A battery starts at 50. Read numbers and add each one to its level, which **always stays between 0 and 100**. Print the level after each.',
      tests: [
        { input: '30 40 -10\n', output: '80\n100\n90\n' },
        { input: '-70 5\n', output: '0\n5\n' },
        { input: '50 1 -200 10\n', output: '100\n100\n0\n10\n' },
      ],
      hints: ['Make `level` private, with `change(int by)` and `get()` around it.', 'In `change`, add first, then pull the value back into the range.', '`level = std::clamp(level + by, 0, 100);`'],
      slips: [
        { id: 'refuse', out: ['80\n80\n70\n', '50\n55\n', '100\n100\n100\n100\n'], say: 'A change that goes too far is ignored. The level should go as far as it can: to 100, or to 0.' },
        { id: 'top-only', out: ['80\n100\n90\n', '-20\n-15\n', '100\n100\n-100\n-90\n'], say: 'The top is guarded, the bottom is not. A battery cannot be below 0.' },
      ],
    },
    { t: 'check', ids: ['cla-pr-who', 'cla-pr-why', 'cla-pr-same'] },
    {
      t: 'deeper',
      title: 'What an invariant is',
      blocks: [
        {
          t: 'md',
          md: `A rule that is true for every object at all times, such as "never below 0", is called an **invariant**. The constructor makes it true, and every public function keeps it true. When something is wrong with the balance, you have to look at one class only, not at the whole program.

Not everything needs this. A point may have any x and any y, so there is no rule, and public members are fine.

Read more: Meyers, *Effective C++*, Item 22: declare data members private. Stroustrup, *A Tour of C++*, chapter 5.`,
        },
      ],
    },
  ],
}

const constant: Page = {
  id: 'const',
  title: 'const and static',
  summary: 'Functions that promise to change nothing, and values that belong to the class.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-cla-static', caption: 'An object holds what is its own. The class holds what all share.' },
    { t: 'syntax', id: 'const-static', title: 'Two small words' },
    {
      t: 'lab',
      id: 'alive',
      title: 'How many are there?',
      ask: {
        q: 'Two in main, and one more inside the block. What is printed?',
        options: ['3 3', '3 2', '1 1'],
        miss: ['c did not live to see the second line.', '', 'a and b are still there at the end.'],
        answer: 1,
        why: 'At the end of the block, c is gone, and its destructor counts down.',
      },
    },
    { t: 'breakit', id: 'not-const', title: 'Show the area', say: 'It should print 12.' },
    {
      t: 'make',
      id: 'tickets',
      title: 'Next, please',
      task: 'Read names until the input ends. Make a `Ticket` for each, which **takes the next number by itself**, starting at 1. Print the number and the name.',
      tests: [
        { input: 'Asha Ravi Zoya\n', output: '1 Asha\n2 Ravi\n3 Zoya\n' },
        { input: 'Meera\n', output: '1 Meera\n' },
        { input: 'A A\n', output: '1 A\n2 A\n' },
      ],
      hints: ['One counter for the whole class: `static inline int next = 1;`', 'Each ticket copies it into its own `number`, and the counter moves on.', '`Ticket(std::string n) : number(next++), name(n) {}`'],
      slips: [
        { id: 'own-counter', out: ['1 Asha\n1 Ravi\n1 Zoya\n', '1 Meera\n', '1 A\n1 A\n'], say: 'Every ticket got a counter of its own, and each one starts at 1. The counter has to be shared.' },
        { id: 'from-two', out: ['2 Asha\n3 Ravi\n4 Zoya\n', '2 Meera\n', '2 A\n3 A\n'], say: 'The first ticket should have number 1. Is the counter moved before or after it is read?' },
      ],
    },
    { t: 'check', ids: ['cla-co-call', 'cla-co-static', 'cla-co-which'] },
    {
      t: 'deeper',
      title: 'Make const the habit',
      blocks: [
        {
          t: 'md',
          md: `Most objects travel as \`const T&\`. On those, only const functions can be called, so a getter without const is useless to half of the program. Write const on every member function that changes nothing.

A static member function has no \`this\`, because it is called without an object: \`Ticket::count()\`.

Read more: Meyers, *Effective C++*, Item 3: use const whenever possible. C++ Core Guidelines [Con.2](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconst-fct). [eel.is/c++draft/class.static](https://eel.is/c++draft/class.static).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [object, build, guard, constant]
