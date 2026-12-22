import type { Page } from '@/learn/types'

/* Virtual functions: the shared words. The C++ is in in/cpp.ts. */

const dispatch: Page = {
  id: 'dispatch',
  title: 'One call, many answers',
  summary: 'virtual lets the object decide, not the pointer.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-vir-which', caption: 'main never asks "what kind are you?". It just calls.' },
    { t: 'syntax', id: 'virtual', title: 'Two words, on two sides' },
    {
      t: 'lab',
      id: 'two-names',
      title: 'With and without',
      ask: {
        q: 'c is a Cat, and a is an Animal& to it. What is printed?',
        options: ['cat cat', 'animal cat', 'animal animal'],
        miss: ['plain is not virtual, so it never looks at the object.', '', 'sound is virtual, so it asks the object.'],
        answer: 1,
        why: 'plain goes by the type of the reference, Animal. sound is virtual, so it goes by the object.',
      },
    },
    { t: 'breakit', id: 'by-value', title: 'A list of shapes', say: 'It should print square circle.' },
    { t: 'arrange', id: 'family', title: 'A mixed list', goal: 'Fill the list and ask each shape for its name. It prints square, then circle.' },
    {
      t: 'make',
      id: 'farm',
      title: 'What does it say?',
      task: 'Read animals. `cat` says meow, `dog` says woof, and any other says `...`. Write the two derived classes; do not change the loop.',
      tests: [
        { input: 'cat dog cat\n', output: 'meow\nwoof\nmeow\n' },
        { input: 'fish dog\n', output: '...\nwoof\n' },
        { input: 'fish\n', output: '...\n' },
      ],
      hints: ['`struct Cat : Animal` with a function `sound`.', 'In Animal, sound has to be virtual. In Cat and Dog, write `override` behind it.', '`make` gives back a `std::make_unique<Cat>()` for "cat".'],
      slips: [
        { id: 'not-virtual', out: ['...\n...\n...\n', '...\n...\n', '...\n'], say: 'Every animal gives the answer of the base class. Which word in Animal lets the object decide?' },
        { id: 'always-woof', out: ['meow\nwoof\nmeow\n', 'woof\nwoof\n', 'woof\n'], say: 'Unknown animals bark. For anything that is not a cat or a dog, make a plain Animal.' },
      ],
    },
    { t: 'check', ids: ['vir-di-who', 'vir-di-need', 'vir-di-word'] },
  ],
}

const table: Page = {
  id: 'table',
  title: 'The table behind it',
  summary: 'How the program finds the right function, step by step in memory.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-vir-table', caption: 'The table is called the vtable, the hidden pointer the vptr. The area of the circle uses 3 for pi.' },
    { t: 'syntax', id: 'by-hand', title: 'The same, written by hand' },
    {
      t: 'lab',
      id: 'sizes',
      title: 'The hidden pointer',
      ask: {
        q: 'Both have one int of 4 bytes. The second also has a virtual function. How large are they?',
        options: ['4 and 4', '4 and 16', '4 and 8'],
        miss: ['Something must tell the object which functions are its own.', '', '4 and 8 make 12, and that is rounded up to 16.'],
        answer: 1,
        why: 'The pointer takes 8 bytes, the int 4, and 4 more keep the next object in line.',
      },
    },
    { t: 'breakit', id: 'in-constructor', title: 'Say your name', say: 'It should print square.' },
    {
      t: 'make',
      id: 'steps',
      title: 'A chain of steps',
      task: 'Read a start number, then steps such as `add 5` or `mul 2`. Derive `Add` and `Mul` from `Step`, and send the number through all of them, in order.',
      tests: [
        { input: '3 add 5 mul 2\n', output: '16\n' },
        { input: '3 mul 2 add 5\n', output: '11\n' },
        { input: '7\n', output: '7\n' },
      ],
      hints: ['Each step keeps its own number, given to its constructor.', '`int run(int x) const override { return x + n; }`', 'Collect them in the vector of `std::unique_ptr<Step>`, then call `x = s->run(x)` for each.'],
      slips: [
        { id: 'backwards', out: ['11\n', '16\n', '7\n'], say: 'The steps ran from last to first. Try both orders on paper: 3 add 5 mul 2 is 16.' },
        { id: 'unchanged', out: ['3\n', '3\n', '7\n'], say: 'The number comes out as it went in: only the run of the base class was called.' },
      ],
    },
    { t: 'check', ids: ['vir-ta-count', 'vir-ta-price', 'vir-ta-slot'] },
    {
      t: 'deeper',
      title: 'What it costs, and who says so',
      blocks: [
        {
          t: 'md',
          md: `The standard does not mention a table. It only says which function has to run. All common compilers do it with one table per class and one pointer per object.

The two extra reads are cheap. The larger cost is that the compiler cannot see which function will run, so it cannot build it into the loop. With \`final\` on a class or function, it often can again.

In a constructor, the hidden pointer still points to the table of the class that is **being built**. This is why virtual calls there do not reach the derived class.

Read more: Meyers, *Effective C++*, Items 9 and 34 to 36. C++ Core Guidelines [C.82](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-ctor-virtual). [eel.is/c++draft/class.virtual](https://eel.is/c++draft/class.virtual).`,
        },
      ],
    },
  ],
}

const abstract: Page = {
  id: 'abstract',
  title: 'override and = 0',
  summary: 'Promise a function in the base, and let each class keep the promise.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-vir-abstract', caption: 'Let Square override only name. What happens?' },
    { t: 'syntax', id: 'pure', title: 'A promise, and keeping it' },
    {
      t: 'lab',
      id: 'total',
      title: 'All areas together',
      ask: {
        q: 'A square of 2 and a rectangle of 3 by 4. What is printed?',
        options: ['0', '16', '9'],
        miss: ['Shape has no area of its own to run.', '', 'Two shapes are added: 4 and 12.'],
        answer: 1,
        why: '4 + 12. The loop knows only Shape, and each object works out its own area.',
      },
    },
    { t: 'breakit', id: 'almost', title: 'Area of a square', say: 'It should print 9.' },
    { t: 'arrange', id: 'interface', title: 'Promise and keep', goal: 'Shape promises an area, and Square keeps it. It prints 25.' },
    {
      t: 'make',
      id: 'fence',
      title: 'Fence for the garden',
      task: 'Read beds: `square a` or `rect a b`. Give each its own class with `length()`, the way around it. Print the **total length** of fence.',
      tests: [
        { input: 'square 2 rect 3 4\n', output: '22\n' },
        { input: 'rect 1 1\n', output: '4\n' },
        { input: 'square 5 square 1\n', output: '24\n' },
      ],
      hints: ['`struct Bed` with `virtual int length() const = 0;`', 'Around a square: 4 · a. Around a rectangle: 2 · (a + b).', 'Keep them in a `std::vector<std::unique_ptr<Bed>>` and add up the lengths.'],
      slips: [
        { id: 'area', out: ['16\n', '1\n', '26\n'], say: 'This is the area of the beds. The fence goes around them.' },
        { id: 'two-sides', out: ['15\n', '2\n', '24\n'], say: 'The rectangle has four sides. You counted only one of each.' },
      ],
    },
    { t: 'check', ids: ['vir-ab-make', 'vir-ab-override', 'vir-ab-final'] },
    {
      t: 'deeper',
      title: 'Always write override',
      blocks: [
        {
          t: 'md',
          md: `Two functions override only if name, parameters and const all match. If one letter is off, you get a **new** function, and the base version keeps running. \`override\` makes the compiler check it.

Write exactly one of the three words: \`virtual\` where it first appears, \`override\` in the derived class, \`final\` when nobody may override it any more.

A class with only pure virtual functions is what Java calls an interface.

Read more: Meyers, *Effective Modern C++*, Item 12. C++ Core Guidelines [C.128](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rh-override) and [C.121](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rh-abstract).`,
        },
      ],
    },
  ],
}

const destructor: Page = {
  id: 'destructor',
  title: 'The virtual destructor',
  summary: 'One line that every base class needs.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-vir-destroy', caption: 'The line is `virtual ~Shape() = default;`.' },
    { t: 'syntax', id: 'virtual-dtor', title: 'The line' },
    {
      t: 'lab',
      id: 'order',
      title: 'Which ones, and in which order?',
      ask: {
        q: 'p is a unique_ptr<Base> to a Derived. What is printed at the end?',
        options: ['base', 'derived base', 'base derived'],
        miss: ['Without virtual, that is what could happen. Here it is virtual.', '', 'It is torn down from the outside in: derived first.'],
        answer: 1,
        why: 'The virtual destructor finds the derived one first. The base part always goes last.',
      },
    },
    { t: 'breakit', id: 'not-virtual', title: 'Close the file', say: 'It should print file closed, then stream closed.' },
    {
      t: 'make',
      id: 'wheels',
      title: 'Everybody says goodbye',
      task: 'Read numbers. For each, the given code makes a `Wheel` with that number and deletes it **through a pointer to Part**. It must print `wheel 7 gone`, then `part gone`.',
      tests: [
        { input: '7\n', output: 'wheel 7 gone\npart gone\n' },
        { input: '1 2\n', output: 'wheel 1 gone\npart gone\nwheel 2 gone\npart gone\n' },
      ],
      hints: ['Wheel keeps its number, and prints it in its destructor.', 'delete sees a Part. How does it find the destructor of Wheel?', 'In Part: `virtual ~Part() { … }`. The base destructor runs by itself; do not call it.'],
      slips: [
        { id: 'only-part', out: ['part gone\n', 'part gone\npart gone\n'], say: 'The wheels never say goodbye. Only the destructor of Part ran, because the pointer says Part.' },
        { id: 'twice', out: ['wheel 7 gone\npart gone\npart gone\n', 'wheel 1 gone\npart gone\npart gone\nwheel 2 gone\npart gone\npart gone\n'], say: '"part gone" comes twice. The base destructor runs by itself after yours.' },
      ],
    },
    { t: 'check', ids: ['vir-de-when', 'vir-de-order', 'vir-de-class'] },
    {
      t: 'deeper',
      title: 'The rule',
      blocks: [
        {
          t: 'md',
          md: `Deleting a derived object through a base pointer without a virtual destructor is undefined behaviour. In practice you mostly see what the animation showed: the derived part is forgotten.

The rule for a base class: its destructor is **either public and virtual, or protected and not virtual**. A class that is not a base needs neither, and stays 8 bytes smaller.

Read more: C++ Core Guidelines [C.35](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-dtor-virtual). Meyers, *Effective C++*, Item 7. [eel.is/c++draft/expr.delete](https://eel.is/c++draft/expr.delete).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [dispatch, table, abstract, destructor]
